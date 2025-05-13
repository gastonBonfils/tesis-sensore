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
