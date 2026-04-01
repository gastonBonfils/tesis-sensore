from unittest.mock import patch
from fastapi.testclient import TestClient

from src.main_api import app  # donde definiste FastAPI

from unittest.mock import patch
from datetime import datetime, timedelta
from fastapi.testclient import TestClient
from fastapi import HTTPException

from pathlib import Path
from datetime import datetime

client = TestClient(app)


class MedicionMock:
    def __init__(self):
        self.molino_id_bin = 1
        self.molino_id_hex = "0032"
        self.fecha_medida = "2026-01-01T00:00:00"
        self.tiempo_bueno = 10
        self.tiempo_tormenta = 5
        self.canal_descarga = 1
        self.tiempo_bueno_ajustado = 12
        self.tiempo_tormenta_ajustado = 6
        self.temp_interna = 25.0
        self.rpm = 1000
        self.status_sd = 0
        self.voltaje_bateria = 12.5
        self.fecha_recibido = "2026-01-01T00:05:00"


class ControlMock:
    def __init__(self):
        self.error_timeout = None
        self.hora_arranque = None
        self.error_tiempo_bueno = None
        self.error_canal_descarga = None
        self.error_status_sd = None
        self.error_tiempo_tormenta = None
        self.molino_id_bin = 99
        self.error_id_clash = None
        self.error_temp_interna = None
        self.error_rpm = None
        self.error_voltaje_bateria = None
        self.ultima_fecha_recibida = "2026-01-03T10:44:42"


class IntervalMock:
    def __init__(self):
        self.horas_12 = {
            "max_tb": [807.77, "2026-01-03T01:37:26"],
            "min_tb": [706.45, "2026-01-03T10:03:02"],
            "max_tt": [907.75, "2026-01-03T01:36:13"],
            "min_tt": [796.24, "2026-01-03T10:16:53"],
        }
        self.hora_1 = {
            "max_tb": [802.09, "2026-01-03T10:06:53"],
            "min_tb": [726.47, "2026-01-03T10:35:10"],
            "max_tt": [887.97, "2026-01-03T10:07:27"],
            "min_tt": [796.24, "2026-01-03T10:16:53"],
        }
        self.mins_10 = {
            "max_tb": 810.0,  # remplazamos null por un valor de ejemplo
            "min_tb": 705.0,
            "max_tt": 900.0,
            "min_tt": 795.0,
        }


expected_keys = [
    "fecha_medida",
    "tiempo_bueno",
    "tiempo_tormenta",
    "canal_descarga",
    "tiempo_bueno_ajustado",
    "tiempo_tormenta_ajustado",
    "temp_interna",
    "rpm",
    "voltaje_bateria",
    "fecha_recibido",
    "interval_data",
    "control_info",
]


def test_get_las_n_hours_endpoint_real_formatear_datos():
    molino_id = 1
    last_hours = 2.0

    mock_datos_mediciones = [MedicionMock(), MedicionMock()]
    mock_interval_data = {"min_tb": 0, "max_tb": 20, "min_tt": 0, "max_tt": 10}
    mock_control_data = {"estado": "ok"}

    # Mockeamos solo las funciones que interactúan con la DB
    with patch(
        "src.backend.routes.datos_definitivos_route.get_last_n_hours",
        return_value=mock_datos_mediciones,
    ), patch(
        "src.backend.routes.datos_definitivos_route.get_interval_max_and_min",
        return_value=mock_interval_data,
    ), patch(
        "src.backend.routes.datos_definitivos_route.get_control_info",
        return_value=mock_control_data,
    ):

        response = client.get(
            f"/datos/horas/{molino_id}", params={"last_hours": last_hours}
        )

    assert response.status_code == 200
    data = response.json()

    # Verificamos que la respuesta tenga las llaves que genera formatear_datos

    for key in expected_keys:
        assert key in data
        # Verificamos que tengan la misma longitud que los datos de entrada (2)
        if key not in ["interval_data", "control_info"]:
            assert len(data[key]) == len(mock_datos_mediciones)


def test_get_between_fechas_endpoint_rango_valido():
    molino_id = 1
    fecha_inicio = datetime(2026, 1, 1, 0, 0)
    fecha_fin = fecha_inicio + timedelta(hours=10)  # rango válido < 192

    mock_datos = {
        "fecha_medida": ["2026-01-01T00:00:00", "2026-01-01T01:00:00"],
        "tiempo_bueno_ajustado": [10, 12],
        "tiempo_tormenta_ajustado": [5, 6],
        "canal_descargas": [1, 1],
        "temp_interna": [25.0, 25.5],
        "rpm": [1000, 1020],
    }

    with patch(
        "src.backend.routes.datos_definitivos_route.get_between_dates",
        return_value=mock_datos,
    ) as mock_get, patch(
        "src.backend.routes.datos_definitivos_route.formatear_datos",
        return_value={"resultado": "formateado"},
    ) as mock_formatear:

        response = client.get(
            f"/datos/entre/{molino_id}",
            params={
                "fecha_inicio": fecha_inicio.isoformat(),
                "fecha_fin": fecha_fin.isoformat(),
            },
        )

    assert response.status_code == 200
    data = response.json()
    assert data["resultado"] == "formateado"

    mock_get.assert_called_once_with(
        molino_id=molino_id, fecha_inicio=fecha_inicio, fecha_fin=fecha_fin
    )
    mock_formatear.assert_called_once_with(full_data=mock_datos)


def test_get_between_fechas_endpoint_rango_excedido():
    molino_id = 1
    fecha_inicio = datetime(2026, 1, 1, 0, 0)
    fecha_fin = fecha_inicio + timedelta(hours=193)  # rango > 192

    response = client.get(
        f"/datos/entre/{molino_id}",
        params={
            "fecha_inicio": fecha_inicio.isoformat(),
            "fecha_fin": fecha_fin.isoformat(),
        },
    )

    # Debe devolver HTTP 400
    assert response.status_code == 400
    data = response.json()
    assert "El rango de fechas no puede superar" in data["detail"]


def test_get_between_fechas_rango_valido_real_formatear_datos():
    molino_id = 1
    fecha_inicio = datetime(2026, 1, 1, 0, 0)
    fecha_fin = fecha_inicio + timedelta(hours=10)  # rango válido < 192

    mock_datos = [MedicionMock(), MedicionMock()]

    # Mock solo la función que obtiene datos de la DB
    with patch(
        "src.backend.routes.datos_definitivos_route.get_between_dates",
        return_value=mock_datos,
    ):
        response = client.get(
            f"/datos/entre/{molino_id}",
            params={
                "fecha_inicio": fecha_inicio.isoformat(),
                "fecha_fin": fecha_fin.isoformat(),
            },
        )

    assert response.status_code == 200
    data = response.json()

    for key in expected_keys:
        assert key in data
        if key not in ["interval_data", "control_info"]:
            assert len(data[key]) == len(mock_datos)


def test_get_between_fechas_rango_excedido():
    molino_id = 1
    fecha_inicio = datetime(2026, 1, 1, 0, 0)
    fecha_fin = fecha_inicio + timedelta(hours=193)  # rango > 192

    response = client.get(
        f"/datos/entre/{molino_id}",
        params={
            "fecha_inicio": fecha_inicio.isoformat(),
            "fecha_fin": fecha_fin.isoformat(),
        },
    )

    assert response.status_code == 400
    data = response.json()
    assert "El rango de fechas no puede superar" in data["detail"]


import pytest


@pytest.fixture
def mock_mediciones():
    return [MedicionMock(), MedicionMock()]


def test_get_since_fecha_medida_endpoint(mock_mediciones):
    molino_id = 1
    fecha_desde = datetime(2026, 1, 1, 0, 0)
    n_hours = 5.0

    mock_interval_data = IntervalMock()
    mock_control_data = ControlMock()

    # Mockeamos las funciones de DB
    with patch(
        "src.backend.routes.datos_definitivos_route.get_since_fecha_recibida",
        return_value=mock_mediciones,
    ), patch(
        "src.backend.routes.datos_definitivos_route.get_interval_max_and_min",
        return_value=mock_interval_data,
    ), patch(
        "src.backend.routes.datos_definitivos_route.get_control_info",
        return_value=mock_control_data,
    ):

        response = client.get(
            f"/datos/desde/{molino_id}",
            params={"fecha_desde_medido": fecha_desde.isoformat(), "n_hours": n_hours},
        )

    assert response.status_code == 200
    data = response.json()

    # Verificamos todas las llaves generadas por formatear_datos
    for key in expected_keys:
        assert key in data
        if key not in ["interval_data", "control_info"]:
            assert len(data[key]) == len(mock_mediciones)


def test_exportar_mediciones_txt(mock_mediciones):
    molino_id = 1
    fecha_inicio = datetime(2026, 1, 1, 0, 0)
    fecha_fin = datetime(2026, 1, 1, 1, 0)

    with patch(
        "src.backend.routes.datos_definitivos_route.get_between_dates",
        return_value=mock_mediciones,
    ):
        response = client.get(
            "/datos/txt",
            params={
                "molino": molino_id,
                "fecha_inicio": fecha_inicio.isoformat(),
                "fecha_fin": fecha_fin.isoformat(),
            },
        )

    # Status code
    assert response.status_code == 200

    # Content-Disposition header
    filename_expected = f"mediciones_{fecha_inicio.strftime('%Y_%m_%d-%H_%M')}a{fecha_fin.strftime('%Y_%m_%d-%H_%M')}.txt"
    assert (
        response.headers["content-disposition"]
        == f"attachment; filename={filename_expected}"
    )

    # Contenido
    text_content = response.text
    for m in mock_mediciones:
        expected_line = f"{m.molino_id_bin} | {m.molino_id_hex} | {m.tiempo_tormenta} | {m.tiempo_bueno} | {m.temp_interna} | {m.canal_descarga} | {m.rpm} | {m.status_sd} | {m.voltaje_bateria} | {m.fecha_medida}"
        assert expected_line in text_content


def test_exportar_mediciones_txt_rango_excedido():
    molino_id = 1
    fecha_inicio = datetime(2026, 1, 1, 0, 0)
    # Fecha fin > 48 horas después de inicio
    fecha_fin = fecha_inicio + timedelta(hours=49)

    response = client.get(
        "/datos/txt",
        params={
            "molino": molino_id,
            "fecha_inicio": fecha_inicio.isoformat(),
            "fecha_fin": fecha_fin.isoformat(),
        },
    )

    assert response.status_code == 400
    assert (
        f"El rango de fechas no puede superar las 48 horas" in response.json()["detail"]
    )
