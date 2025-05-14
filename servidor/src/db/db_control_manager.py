from datetime import datetime, timedelta
from . import declarative_base
from .models import Medicion, Control
from sqlalchemy.exc import SQLAlchemyError


def initControlRow(molino_id):
    """
    Toma la id de un molino y crea su entrada en la tabla de control
    si es que no existe
    """
    session = declarative_base.getSession()
    # Primero chequeo si existe la fila para esa id
    # Suponé que querés agregar un `Molino` solo si no existe con cierto ID
    existe = session.query(Control).filter_by(molino_id_bin=molino_id).first()

    if existe:
        return None

    else:
        # Si no existe, la creo
        control_vacio = Control(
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
        try:
            session.add(control_vacio)
            session.commit()
        except SQLAlchemyError as e:
            session.rollback()
            session.close()
            return e


def update_hora_arranque(molino_id, hora_nueva=None):
    """
    Actualiza la hora de arranque en la tabla de control
    Llamado con datetime.now() cuando se inicia el molino y
    llamado con null cuando se desconecta
    """

    session = declarative_base.getSession()

    try:
        columna = session.query(Control).filter_by(molino_id_bin=molino_id).first()

        if columna:
            columna.hora_arranque = hora_nueva
            session.commit()

        return None
    except SQLAlchemyError as e:
        session.rollback()
        session.close()
        return e


def update_defective_errors(
    molino_id,
    error_tt=False,
    error_tb=False,
    error_ds=False,
    error_temp=False,
    error_rpm=False,
):
    """
    Segun que sea true o false marca
    """
    hora_acutal = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    session = declarative_base.getSession()

    try:
        columna = session.query(Control).filter_by(molino_id_bin=molino_id).first()

        if columna:
            # vamos error por error y marcamos la hora actual si hubo error
            # sino lo dejamos igual
            columna.error_tiempo_tormenta = (
                hora_acutal if error_tt else columna.error_tiempo_tormenta
            )
            columna.error_tiempo_bueno = (
                hora_acutal if error_tb else columna.error_tiempo_bueno
            )
            session.commit()

        return None
    except SQLAlchemyError as e:
        session.rollback()
        session.close()
        return e


def update_timeout_error(molino_id):
    hora_acutal = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    session = declarative_base.getSession()

    try:
        columna = session.query(Control).filter_by(molino_id_bin=molino_id).first()

        if columna:
            # vamos error por error y marcamos la hora actual si hubo error
            # sino lo dejamos igual
            columna.error_timeout = hora_acutal
            session.commit()

        return None
    except SQLAlchemyError as e:
        session.rollback()
        session.close()
        return e
