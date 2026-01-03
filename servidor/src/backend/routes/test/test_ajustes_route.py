from fastapi.testclient import TestClient
from src.main_api import app  # donde definiste FastAPI
import pytest
import json
from unittest.mock import patch, mock_open, MagicMock
import os
from pathlib import Path
from datetime import datetime

client = TestClient(app)
RUTA_JSONS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ajustes_json")
offsets_dir = Path(__file__).resolve().parent.parent.parent / "ajustes" / "ajustes_json"


def test_validar_expresion_route_success(monkeypatch):
    # Patchear la función interna para que devuelva algo predecible
    monkeypatch.setattr(
        "src.backend.routes.ajustes_route.validar_expresion",
        lambda expresion_string: (0, "funcion_ok"),
    )

    response = client.get("/ajustes/validar_expresion", params={"expr_string": "x+1"})
    assert response.status_code == 200
    assert response.json() == [
        0,
        "funcion_ok",
    ]  # tu endpoint devuelve lista [err, str(res)]


def test_validar_expresion_route_error(monkeypatch):
    # Patcheamos la función interna para que devuelva error
    monkeypatch.setattr(
        "src.backend.routes.ajustes_route.validar_expresion",
        lambda expresion_string: (1, Exception("fallo en expresion")),
    )

    response = client.get("/ajustes/validar_expresion", params={"expr_string": "mal"})

    assert response.status_code == 200
    err, res_str = response.json()
    assert err == 1
    assert "fallo en expresion" in res_str


"""
subida de ajustes
"""


payload_valido = {
    "sensorId": "95",
    "ajustes": {
        "ajuste_canal_tiempo_tormenta": [
            {"expression": "0.5", "condition": "x>0"},
            {"expression": "x*3", "condition": "x<=0"},
        ],
        "ajuste_canal_tiempo_bueno": [{"expression": "x", "condition": "1"}],
    },
    "canal": "",
}

payload_invalido_expresion_tt = {
    "sensorId": "98",
    "ajustes": {
        "ajuste_canal_tiempo_tormenta": [
            {"expression": "x+y", "condition": "x>0"},
            {"expression": "2", "condition": "x<=0"},
        ],
        "ajuste_canal_tiempo_bueno": [{"expression": "x", "condition": "1"}],
    },
    "canal": "",
}
payload_invalido_condition_tt = {
    "sensorId": "98",
    "ajustes": {
        "ajuste_canal_tiempo_tormenta": [
            {"expression": "x", "condition": "x>0"},
            {"expression": "x*2", "condition": "hola<x"},
        ],
        "ajuste_canal_tiempo_bueno": [{"expression": "x*3", "condition": "1"}],
    },
    "canal": "",
}

payload_invalido_expresion_tb = {
    "sensorId": "98",
    "ajustes": {
        "ajuste_canal_tiempo_tormenta": [
            {"expression": "x", "condition": "x>0"},
            {"expression": "x*2", "condition": "x<=0"},
        ],
        "ajuste_canal_tiempo_bueno": [{"expression": "y+2.3", "condition": "1"}],
    },
    "canal": "",
}

payload_invalido_condition_tb = {
    "sensorId": "98",
    "ajustes": {
        "ajuste_canal_tiempo_tormenta": [
            {"expression": "x", "condition": "x>0"},
            {"expression": "x*2", "condition": "x<=0"},
        ],
        "ajuste_canal_tiempo_bueno": [{"expression": "x*3", "condition": "hola>x"}],
    },
    "canal": "",
}

payloads = {
    "expresion_tb": payload_invalido_expresion_tb,
    "condition_tb": payload_invalido_condition_tb,
    "condition_tt": payload_invalido_condition_tt,
    "expresion_tt": payload_invalido_expresion_tt,
}


def test_subir_ajustes_success():
    # Patch de funciones internas y filesystem
    with patch(
        "src.backend.routes.ajustes_route.json_a_funcion", return_value=(0, None, None)
    ), patch("builtins.open", mock_open()) as m_open, patch(
        "pathlib.Path.exists", return_value=False
    ):

        response = client.post("/ajustes/subir", json=payload_valido)
        assert response.status_code == 200
        data = response.json()
        assert data["sensorId"] == 95
        assert data["ajustes"] == payload_valido["ajustes"]
        assert data["sePisoNombre"] is False
        m_open.assert_called_once()  # verificamos que intentó guardar el archivo


def test_subir_ajustes_error_json_a_funcion():
    # json_a_funcion devuelve error
    with patch(
        "src.backend.routes.ajustes_route.json_a_funcion",
        return_value=(1, Exception("error json"), None),
    ):
        response = client.post("/ajustes/subir", json=payload_valido)
        assert response.status_code == 422
        assert "error" in response.json()["detail"]


# Test para expresión inválida en canal tormenta
def test_subir_ajustes_error_expresion_tt():
    with patch(
        "src.backend.routes.ajustes_route.json_a_funcion",
        return_value=(1, Exception("error expresion_tt"), None),
    ):
        response = client.post("/ajustes/subir", json=payloads["expresion_tt"])
        assert response.status_code == 422
        assert "error" in response.json()["detail"]


# Test para condición inválida en canal tormenta
def test_subir_ajustes_error_condition_tt():
    with patch(
        "src.backend.routes.ajustes_route.json_a_funcion",
        return_value=(1, Exception("error condition_tt"), None),
    ):
        response = client.post("/ajustes/subir", json=payloads["condition_tt"])
        assert response.status_code == 422
        assert "error" in response.json()["detail"]


# Test para expresión inválida en canal bueno
def test_subir_ajustes_error_expresion_tb():
    with patch(
        "src.backend.routes.ajustes_route.json_a_funcion",
        return_value=(1, Exception("error expresion_tb"), None),
    ):
        response = client.post("/ajustes/subir", json=payloads["expresion_tb"])
        assert response.status_code == 422
        assert "error" in response.json()["detail"]


# Test para condición inválida en canal bueno
def test_subir_ajustes_error_condition_tb():
    with patch(
        "src.backend.routes.ajustes_route.json_a_funcion",
        return_value=(1, Exception("error condition_tb"), None),
    ):
        response = client.post("/ajustes/subir", json=payloads["condition_tb"])
        assert response.status_code == 422
        assert "error" in response.json()["detail"]


def test_subir_ajustes_se_piso_nombre_mock():
    """
    Testa que se_piso_nombre sea True sin crear archivos reales,
    usando mocks para Path.exists() y Path.rename().
    """

    # Mockeamos Path.exists para que devuelva True (simula que el archivo ya existe)
    with patch("pathlib.Path.exists", return_value=True), patch(
        "pathlib.Path.rename"
    ) as mock_rename, patch(
        "src.backend.routes.ajustes_route.json_a_funcion", return_value=(0, None, None)
    ), patch(
        "src.backend.routes.ajustes_route.datetime"
    ) as mock_dt:

        # Mock de datetime para timestamp predecible
        fake_dt = mock_dt.now.return_value
        fake_dt.strftime.return_value = "20260103_1234"

        response = client.post("/ajustes/subir", json=payload_valido)

        # Revisamos la respuesta
        assert response.status_code == 200
        data = response.json()
        assert data["sePisoNombre"] is True

        # Verificamos que Path.rename() fue llamado
        assert mock_rename.called


def test_evaluar_ajuste_endpoint():
    """
    Testea el endpoint /ajustes/evaluar
    """

    molino_id = 42
    valor_campo_mv = 10.0

    # Creamos mocks para las funciones devueltas por get_funcion_ajuste
    mock_tormenta = MagicMock(return_value=15.5)
    mock_buenos = MagicMock(return_value=7.25)

    with patch(
        "src.backend.routes.ajustes_route.get_funcion_ajuste",
        return_value=(mock_tormenta, mock_buenos),
    ):
        # Llamamos al endpoint con query params
        response = client.get(
            "/ajustes/evaluar",
            params={"molino_id": molino_id, "valor_campo_mv": valor_campo_mv},
        )

    # Revisamos la respuesta
    assert response.status_code == 200
    data = response.json()
    assert data["molinoId"] == molino_id
    assert data["valorCampo_mv"] == valor_campo_mv
    assert data["resultadoTormenta_VM"] == 15.5
    assert data["resultadoBuenos_VM"] == 7.25

    # Verificamos que los mocks fueron llamados con el valor correcto
    mock_tormenta.assert_called_once_with(valor_campo_mv)
    mock_buenos.assert_called_once_with(valor_campo_mv)


def test_datos_prueba_valido():
    """
    Test para el endpoint /ajustes/datos_prueba con payload válido
    """

    # Mockeamos caso_a_funcion para que devuelva error=0 y una función simple
    mock_func = lambda x: x * 2  # función de ejemplo
    with patch(
        "src.backend.routes.ajustes_route.caso_a_funcion", return_value=(0, mock_func)
    ):
        response = client.post("/ajustes/datos_prueba", json=payload_valido)

    assert response.status_code == 200
    data = response.json()
    # Revisamos que devuelva lista de pares [x,y]
    assert isinstance(data, list)
    assert len(data) > 0
    x0, y0 = data[0]
    # Verificamos que la función se aplicó correctamente
    assert y0 == mock_func(data[0][0])


def test_datos_prueba_error():
    """
    Test para el endpoint /ajustes/datos_prueba con payload inválido que genera error
    """

    # Mockeamos caso_a_funcion para que devuelva error=1
    mock_error = Exception("error expresion_tt")
    with patch(
        "src.backend.routes.ajustes_route.caso_a_funcion", return_value=(1, mock_error)
    ):
        response = client.post(
            "/ajustes/datos_prueba", json=payload_invalido_expresion_tt
        )

    assert response.status_code == 422
    data = response.json()
    assert "error" in data["detail"]
    assert str(mock_error) in data["detail"]["error"]
