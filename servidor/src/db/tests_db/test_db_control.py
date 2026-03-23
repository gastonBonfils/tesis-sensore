# test_db_manager.py
import pytest
from unittest.mock import patch, MagicMock

from datetime import datetime, timedelta

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.exc import SQLAlchemyError
from src.db.db_control_manager import initControlRow, update_hora_arranque
from src.db.models import Control, Base


# Fixture de DB en memoria
@pytest.fixture
def test_session():
    engine = create_engine("sqlite:///:memory:")  # DB temporal
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()
    yield session
    session.close()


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


def test_initControlRow_crea_si_no_existe(test_session):
    """Si no existe la fila, debe crearla"""

    molino_id = 1

    with patch(
        "src.db.db_control_manager.declarative_base.getSession",
        return_value=test_session,
    ):
        # No hay fila previa
        result = initControlRow(molino_id)
        assert result is None  # no debe retornar error

        # Verificamos que ahora exista en la DB
        fila = test_session.query(Control).filter_by(molino_id_bin=molino_id).first()
        assert fila is not None
        assert fila.molino_id_bin == molino_id
        # Los campos de error deben ser None
        assert fila.error_id_clash is None
        assert fila.error_timeout is None
        assert fila.error_tiempo_tormenta is None
        assert fila.error_tiempo_bueno is None
        assert fila.error_temp_interna is None
        assert fila.error_canal_descarga is None
        assert fila.error_rpm is None
        assert fila.error_status_sd is None
        assert fila.error_voltaje_bateria is None


def test_initControlRow_no_crea_si_existe(test_session):
    """Si la fila ya existe, no debe crear nada"""

    molino_id = 2
    # Creamos la fila antes
    test_session.add(
        Control(
            molino_id_bin=molino_id,
            hora_arranque=None,
            error_id_clash=None,
            error_timeout=None,
            error_tiempo_tormenta=None,
            error_tiempo_bueno=None,
            error_temp_interna=None,
            error_canal_descarga=None,
            error_rpm=None,
            error_status_sd=None,
            error_voltaje_bateria=None,
        )
    )
    test_session.commit()

    with patch(
        "src.db.db_control_manager.declarative_base.getSession",
        return_value=test_session,
    ):
        result = initControlRow(molino_id)
        assert result is None  # tampoco debe retornar error

        # Verificamos que no se haya duplicado
        filas = test_session.query(Control).filter_by(molino_id_bin=molino_id).all()
        assert len(filas) == 1


def test_initControlRow_error_en_excepcion(test_session):
    """Forza un error de la DB (datatype mismatch) y verifica que se entra al except"""

    # Le pasamos un ID inválido (string donde se espera int)
    molino_id = "molinoX"

    with patch(
        "src.db.db_control_manager.declarative_base.getSession",
        return_value=test_session,
    ):
        result = initControlRow(molino_id)

        # Debe retornar un SQLAlchemyError
        assert isinstance(result, SQLAlchemyError)

        # Opcional: podemos verificar que el mensaje contenga "datatype" (depende de la DB)
        assert "datatype" in str(result)


"""
update hora_aranque
"""


def test_update_hora_arranque_molino_no_existe(test_session):
    """Si el molino_id no existe, no debe romper ni crear nada"""
    molino_id = 99  # ID que no existe

    with patch(
        "src.db.db_control_manager.declarative_base.getSession",
        return_value=test_session,
    ):
        result = update_hora_arranque(molino_id, datetime(2026, 1, 3, 12, 0))
        assert result is None

        fila = test_session.query(Control).filter_by(molino_id_bin=molino_id).first()
        assert fila is None  # no se creó nada


def test_update_hora_arranque_normal(test_session):
    """Actualiza la hora de arranque correctamente usando make_control"""
    molino_id = 1
    fila = make_control(molino_id, None)
    test_session.add(fila)
    test_session.commit()

    nueva_hora = datetime(2026, 1, 3, 14, 0)
    with patch(
        "src.db.db_control_manager.declarative_base.getSession",
        return_value=test_session,
    ):
        result = update_hora_arranque(molino_id, nueva_hora)
        assert result is None

        fila_actualizada = (
            test_session.query(Control).filter_by(molino_id_bin=molino_id).first()
        )
        assert fila_actualizada.hora_arranque == nueva_hora


def test_update_hora_arranque_hora_invalida(test_session):
    """Si se pasa una hora inválida (no datetime ni None), debe retornar un SQLAlchemyError"""
    molino_id = 2
    fila = make_control(molino_id, None)
    test_session.add(fila)
    test_session.commit()

    hora_nueva_invalida = "no es una fecha"  # string en vez de datetime
    with patch(
        "src.db.db_control_manager.declarative_base.getSession",
        return_value=test_session,
    ):
        result = update_hora_arranque(molino_id, hora_nueva_invalida)

        assert isinstance(result, SQLAlchemyError)
