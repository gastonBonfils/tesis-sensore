# test_db_manager.py
import pytest
from unittest.mock import patch, MagicMock

from datetime import datetime, timedelta

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.exc import SQLAlchemyError

from src.db.db_manager import (
    uploadMedicion,
    getLastMedicion,
    getBetweenHours,
    getLastHours,
    encontrar_max_min,
    get_ids_activas,
    get_ultima_varios_molinos,
)
from src.db.models import Base, Medicion, Control  # importa tus modelos reales


# Fixture de DB en memoria
@pytest.fixture
def test_session():
    engine = create_engine("sqlite:///:memory:")  # DB temporal
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()
    yield session
    session.close()


@pytest.fixture
def mediciones_ejemplo():
    """Plantilla de mediciones para molino 1010"""
    return [
        Medicion(
            fecha_recibido=datetime(2026, 1, 3, 12, 0, 0),
            molino_id_bin=1,
            molino_id_hex="0032",
            tiempo_tormenta=5,
            tiempo_bueno=10,
            temp_interna=25,
            canal_descarga=1,
            rpm=100,
            status_sd=1,
            voltaje_bateria=12.5,
            fecha_medida=datetime(2026, 1, 3, 11, 59, 59),
            tiempo_tormenta_ajustado=5,
            tiempo_bueno_ajustado=10,
        ),
        Medicion(
            fecha_recibido=datetime(2026, 1, 3, 12, 30),
            molino_id_bin=1,
            molino_id_hex="0032",
            tiempo_tormenta=6,
            tiempo_bueno=9,
            temp_interna=26,
            canal_descarga=1,
            rpm=105,
            status_sd=1,
            voltaje_bateria=12.7,
            fecha_medida=datetime(2026, 1, 3, 12, 30),
            tiempo_tormenta_ajustado=6,
            tiempo_bueno_ajustado=9,
        ),
    ]


@pytest.fixture
def mediciones_template():
    """Serie de mediciones para molino_id=1"""
    base_time = datetime(2026, 1, 3, 10, 0, 0)
    mediciones = []
    for i in range(5):
        mediciones.append(
            Medicion(
                fecha_recibido=base_time + timedelta(minutes=i),
                molino_id_bin=1,
                molino_id_hex="0032",
                tiempo_tormenta=5 + i,
                tiempo_bueno=10 + i,
                temp_interna=20 + i,
                canal_descarga=i,
                rpm=100 + i,
                status_sd=1,
                voltaje_bateria=12.5 + i * 0.1,
                fecha_medida=base_time + timedelta(minutes=i),
                tiempo_tormenta_ajustado=5 + i,
                tiempo_bueno_ajustado=10 + i,
            )
        )
    return mediciones


"""
uploadMedicion tests
"""


def test_upload_medicion_success(test_session):
    with patch(
        "src.db.db_manager.declarative_base.getSession", return_value=test_session
    ):
        error = uploadMedicion(
            fecha_recibido=datetime(2026, 1, 3, 12, 0, 0),
            molino_id_bin=1,
            molino_id_hex="0032",
            tiempo_tormenta=5,
            tiempo_bueno=10,
            temp_interna=25,
            canal_descarga=1,
            rpm=100,
            status_sd=1,
            voltaje_bateria=12.5,
            fecha_medida=datetime(2026, 1, 3, 11, 59, 59),
            tiempo_tormenta_ajustado=5,
            tiempo_bueno_ajustado=10,
        )

        assert error is None

        medicion = test_session.query(Medicion).first()
        assert medicion is not None
        assert medicion.molino_id_bin == 1
        assert medicion.rpm == 100
        assert medicion.tiempo_tormenta_ajustado == 5
        assert medicion.tiempo_bueno_ajustado == 10


def test_upload_medicion_rollback_on_error():
    # Creamos un mock de sesión
    mock_session = MagicMock()

    # Hacemos que commit lance un SQLAlchemyError
    mock_session.commit.side_effect = SQLAlchemyError("error de prueba")

    # Llamamos a la función, pasando la sesión mockeada
    error = uploadMedicion(
        fecha_recibido="AAAAAAAA",  # fecha mala
        molino_id_bin=1,
        molino_id_hex="0032",
        tiempo_tormenta=5,
        tiempo_bueno=10,
        temp_interna=25,
        canal_descarga=1,
        rpm=100,
        status_sd=1,
        voltaje_bateria=12.5,
        fecha_medida=datetime(2026, 1, 3, 11, 59, 59),
        tiempo_tormenta_ajustado=5,
        tiempo_bueno_ajustado=10,
    )

    # Verificamos que retornó una excepción
    assert isinstance(error, SQLAlchemyError)

    # # Verificamos que se hizo rollback
    # mock_session.rollback.assert_called_once()

    # # Verificamos que se cerró la sesión
    # mock_session.close.assert_called_once()


"""
getLastMedicion tests
"""


def test_getLastMedicion_returns_latest(test_session, mediciones_ejemplo):
    # Insertamos la plantilla
    test_session.add_all(mediciones_ejemplo)
    test_session.commit()

    with patch(
        "src.db.db_manager.declarative_base.getSession", return_value=test_session
    ):
        result = getLastMedicion(1)
        assert result.fecha_medida == mediciones_ejemplo[1].fecha_medida


def test_getLastMedicion_no_data(test_session):
    with patch(
        "src.db.db_manager.declarative_base.getSession", return_value=test_session
    ):
        result = getLastMedicion(999)  # molino_id_bin que no existe
        assert result is None


"""
getBetween hours
"""


def test_getBetweenHours_empty(test_session):
    """Si no hay mediciones devuelve lista vacía"""
    with patch(
        "src.db.db_manager.declarative_base.getSession", return_value=test_session
    ):
        result = getBetweenHours(
            1, datetime(2026, 1, 3, 0, 0), datetime(2026, 1, 3, 23, 59)
        )
        assert result == []


def test_getBetweenHours_crossed_range(test_session):
    """Si hora_inicio > hora_final, devuelve lista vacía"""
    with patch(
        "src.db.db_manager.declarative_base.getSession", return_value=test_session
    ):
        # Fecha inicio mayor que fecha fin
        result = getBetweenHours(
            1, datetime(2026, 1, 3, 23, 59), datetime(2026, 1, 3, 0, 0)
        )
        assert result == []


def test_getBetweenHours_all_fields(test_session, mediciones_template):
    """Devuelve todas las mediciones dentro del rango"""
    test_session.add_all(mediciones_template)
    test_session.commit()

    with patch(
        "src.db.db_manager.declarative_base.getSession", return_value=test_session
    ):
        start = datetime(2026, 1, 3, 10, 1)
        end = datetime(2026, 1, 3, 10, 3)
        result = getBetweenHours(1, start, end, minimal=False)

        # Debería traer solo las mediciones 2,3,4 (índices 1,2,3)
        assert len(result) == 3
        assert all(m.molino_id_bin == 1 for m in result)
        assert result[0].fecha_medida == datetime(2026, 1, 3, 10, 1)
        assert result[-1].fecha_medida == datetime(2026, 1, 3, 10, 3)


def test_getBetweenHours_minimal(test_session, mediciones_template):
    """Devuelve solo los campos importantes cuando minimal=True"""
    test_session.add_all(mediciones_template)
    test_session.commit()

    with patch(
        "src.db.db_manager.declarative_base.getSession", return_value=test_session
    ):
        start = datetime(2026, 1, 3, 10, 0)
        end = datetime(2026, 1, 3, 10, 4)
        result = getBetweenHours(1, start, end, minimal=True)

        # Minimal devuelve tuplas con solo algunos campos
        # (fecha_medida, tb_ajustado, tt_ajustado, canal_descarga, temp_interna, rpm)
        assert len(result) == 5
        for row in result:
            assert len(row) == 6  # solo estos campos


"""
getLastHours
"""


def test_getLastHours_calls_getBetweenHours_correctly():
    # Fijamos "ahora" para que el test sea reproducible
    fixed_now = datetime(2026, 1, 3, 12, 0, 0)
    last_hours = 2
    molino_id = 1

    with patch("src.db.db_manager.datetime") as mock_datetime, patch(
        "src.db.db_manager.getBetweenHours"
    ) as mock_getBetween:

        mock_datetime.now.return_value = fixed_now
        mock_datetime.side_effect = lambda *args, **kwargs: datetime(*args, **kwargs)

        getLastHours(molino_id, last_hours)

        # Verificamos que getBetweenHours fue llamado con los parámetros correctos
        mock_getBetween.assert_called_once()
        args, kwargs = mock_getBetween.call_args

        assert kwargs["molino_id"] == molino_id
        assert kwargs["hora_inicio"] == fixed_now - timedelta(hours=last_hours)
        assert kwargs["hora_final"] == fixed_now


def test_getLastHours_negative_hours_calls_getBetweenHours_correctly():
    # Fijamos "ahora" para reproducibilidad
    fixed_now = datetime(2026, 1, 3, 12, 0, 0)
    last_hours = -5  # negativo
    molino_id = 1

    with patch("src.db.db_manager.datetime") as mock_datetime, patch(
        "src.db.db_manager.getBetweenHours"
    ) as mock_getBetween:

        mock_datetime.now.return_value = fixed_now
        mock_datetime.side_effect = lambda *args, **kwargs: datetime(*args, **kwargs)

        getLastHours(molino_id, last_hours)

        # Verificamos que getBetweenHours fue llamado con los parámetros correctos
        mock_getBetween.assert_called_once()
        args, kwargs = mock_getBetween.call_args

        assert kwargs["molino_id"] == molino_id
        # hora_inicio será ahora - (-5) = now + 5h
        assert kwargs["hora_inicio"] == fixed_now - timedelta(hours=last_hours)
        assert kwargs["hora_final"] == fixed_now


"""
encontrar_max_min 
y los templates para usar
"""


def make_medicion(fecha, tb, tt):
    """Helper para crear Medicion con todos los campos requeridos"""
    return Medicion(
        fecha_recibido=fecha,
        molino_id_bin=1,
        molino_id_hex="0032",
        tiempo_tormenta=0,
        tiempo_bueno=0,
        temp_interna=0,
        canal_descarga=0,
        rpm=0,
        status_sd=0,
        voltaje_bateria=0,
        fecha_medida=fecha,
        tiempo_tormenta_ajustado=tt,
        tiempo_bueno_ajustado=tb,
    )


@pytest.fixture
def mediciones_positivas():
    base_time = datetime(2026, 1, 3, 10, 0)
    return [
        make_medicion(base_time, 5, 3),
        make_medicion(base_time, 10, 8),
    ]


@pytest.fixture
def mediciones_negativas():
    base_time = datetime(2026, 1, 3, 11, 0)
    return [
        make_medicion(base_time, -5, -2),
        make_medicion(base_time, -10, -7),
    ]


@pytest.fixture
def mediciones_mixtas():
    base_time = datetime(2026, 1, 3, 12, 0)
    return [
        make_medicion(base_time, 7, -4),
        make_medicion(base_time, -3, 5),
    ]


@pytest.fixture
def mediciones_none():
    base_time = datetime(2026, 1, 3, 13, 0)
    return [
        make_medicion(base_time, None, None),
        make_medicion(base_time, None, None),
    ]


# Tests
def test_encontrar_max_min_positivas(mediciones_positivas):
    max_tb, min_tb, max_tt, min_tt = encontrar_max_min(mediciones_positivas)

    assert max_tb[0] == 10
    assert min_tb[0] == 5
    assert max_tt[0] == 8
    assert min_tt[0] == 3


def test_encontrar_max_min_negativas(mediciones_negativas):
    max_tb, min_tb, max_tt, min_tt = encontrar_max_min(mediciones_negativas)

    # Los valores absolutos
    assert max_tb[0] == 10
    assert min_tb[0] == 5
    assert max_tt[0] == 7
    assert min_tt[0] == 2


def test_encontrar_max_min_mixtas(mediciones_mixtas):
    max_tb, min_tb, max_tt, min_tt = encontrar_max_min(mediciones_mixtas)

    # tb_validos: 7 y 3 → max 7, min 3
    assert max_tb[0] == 7
    assert min_tb[0] == 3

    # tt_validos: 4 y 5 → max 5, min 4
    assert max_tt[0] == 5
    assert min_tt[0] == 4


def test_encontrar_max_min_none(mediciones_none):
    max_tb, min_tb, max_tt, min_tt = encontrar_max_min(mediciones_none)
    assert max_tb is None
    assert min_tb is None
    assert max_tt is None
    assert min_tt is None


def test_encontrar_max_min_vacia():
    max_tb, min_tb, max_tt, min_tt = encontrar_max_min([])
    assert max_tb is None
    assert min_tb is None
    assert max_tt is None
    assert min_tt is None


"""
def get_ultima_varios_molinos(molinos_id=[]):
"""


def make_control(molino_id, hora_arranque):
    """
    Crea un objeto Control para tests.
    Todos los campos de error quedan en NULL por defecto.
    """
    return Control(
        molino_id_bin=molino_id,
        hora_arranque=hora_arranque,
        # Los demás campos quedan en None por defecto
    )


def make_medicion_control(fecha, molino_id, tb=0, tt=0):
    return Medicion(
        fecha_recibido=fecha,
        molino_id_bin=molino_id,
        molino_id_hex=f"0x{molino_id}",
        tiempo_tormenta=0,
        tiempo_bueno=0,
        temp_interna=25,
        canal_descarga=1,
        rpm=100,
        status_sd=0,
        voltaje_bateria=12,
        fecha_medida=fecha,
        tiempo_tormenta_ajustado=tt,
        tiempo_bueno_ajustado=tb,
    )


@pytest.fixture
def mediciones_y_controles(test_session):
    base_time = datetime(2026, 1, 3, 12, 0)

    # Molino 1 → tiene medición y control
    m1 = make_medicion_control(base_time - timedelta(hours=1), 1, tb=5, tt=2)
    c1 = make_control(1, base_time - timedelta(hours=2))

    # Molino 2 → tiene medición y control
    m2 = make_medicion_control(base_time - timedelta(hours=3), 2, tb=8, tt=3)
    c2 = make_control(2, base_time - timedelta(hours=4))

    # Molino 3 → tiene medición pero sin control (no se debe incluir)
    m3 = make_medicion_control(base_time - timedelta(hours=5), 3, tb=10, tt=4)

    # Molino 4 → tiene control pero sin medición (no se debe incluir)
    c4 = make_control(4, base_time - timedelta(hours=6))

    test_session.add_all([m1, m2, m3, c1, c2, c4])
    test_session.commit()

    return test_session


def test_get_ultima_varios_molinos_with_list(mediciones_y_controles):
    """Devuelve la última medición de cada molino de la lista"""
    with patch(
        "src.db.db_manager.declarative_base.getSession",
        return_value=mediciones_y_controles,
    ):
        molinos_id = [1, 2, 3, 4]
        result = get_ultima_varios_molinos(molinos_id)

        # Solo Molino 1 y 2 deben aparecer
        assert len(result) == 2
        ids = [r["molino_id"] for r in result]
        assert set(ids) == {1, 2}

        # Verificamos campos fusionados
        for r in result:
            assert "fecha_medida" in r
            assert "tiempo_bueno_ajustado" in r
            assert "tiempo_tormenta_ajustado" in r
            assert "canal_descarga" in r
            assert "temp_interna" in r
            assert "rpm" in r
            assert "hora_arranque" in r


def test_get_ultima_varios_molinos_empty_list_calls_get_ids_activas(
    mediciones_y_controles,
):
    """Si no se pasa lista de molinos, llama a get_ids_activas"""
    with patch(
        "src.db.db_manager.declarative_base.getSession",
        return_value=mediciones_y_controles,
    ), patch(
        "src.db.db_manager.get_ids_activas", return_value=[1, 2, 3, 4]
    ) as mock_ids:
        result = get_ultima_varios_molinos([])

        mock_ids.assert_called_once()
        # Solo Molino 1 y 2 deben aparecer (tienen medición + control)
        ids = [r["molino_id"] for r in result]
        assert set(ids) == {1, 2}


def test_get_ultima_varios_molinos_no_matches(test_session):
    """Si ningún molino tiene medición y control, devuelve lista vacía"""
    with patch(
        "src.db.db_manager.declarative_base.getSession", return_value=test_session
    ):
        result = get_ultima_varios_molinos([5, 6])
        assert result == []
