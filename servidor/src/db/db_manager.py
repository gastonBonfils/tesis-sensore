"""
Este archivo funciona como para ser importado por otros módulos
Capaz no es muy extenso
"""

# from db import declarative_base
# from db.models import Medicion
from datetime import datetime, timedelta
from . import declarative_base
from .models import Medicion
from sqlalchemy.exc import SQLAlchemyError


def uploadMedicion(
    fecha_recibido,
    molino_id_bin,
    molino_id_hex,
    tiempo_tormenta,
    tiempo_bueno,
    temp_interna,
    canal_descarga,
    rpm,
    status_sd,
    voltaje_bateria,
    fecha_medida,
    tiempo_tormenta_ajustado,
    tiempo_bueno_ajustado,
):
    """
    sube la medicion a la db
    """
    nueva_medicion = Medicion(
        fecha_recibido=fecha_recibido,
        molino_id_bin=molino_id_bin,
        molino_id_hex=molino_id_hex,
        tiempo_tormenta=tiempo_tormenta,
        tiempo_bueno=tiempo_bueno,
        temp_interna=temp_interna,
        canal_descarga=canal_descarga,
        rpm=rpm,
        status_sd=status_sd,
        voltaje_bateria=voltaje_bateria,
        fecha_medida=fecha_medida,
        tiempo_tormenta_ajustado=tiempo_tormenta_ajustado,
        tiempo_bueno_ajustado=tiempo_bueno_ajustado,
    )

    session = declarative_base.getSession()
    # error = 0
    try:
        session.add(nueva_medicion)
        session.commit()
        
        # error = 0
        return None
    except SQLAlchemyError as e:
        session.rollback()
        # error = 1
        session.close()
        return e
    
        
    


def getLastMedicion(molino_id):
    """
        recibe:
    molino_id (int)  : id del molino (por alguna razon anda con int nomas
        a pesar de ser una string en la db)

    devuelve:
     ultima medicion
    """
    session = declarative_base.getSession()

    result = (
        session.query(Medicion)
        .filter(Medicion.molino_id_bin == molino_id)
        .order_by(Medicion.fecha_medida.desc())
        .first()
    )
    session.close()
    return result


# TODO: crear una funcion que devuelva las ultimas N horas y la ultima hora
# dentro de la misma funcion, en vez de hacer dos consultas


"""
ZONA REFACTOR
"""


def getBetweenHours(molino_id, hora_inicio, hora_final, minimal=False):
    """
    Funcion que devuelve datos entre horas, será usada por las otras funciones
    como wrapper
    molino_id (int) : id del molino
    hora_inicio
    hora_fin
    minimal (bool)  : devolver todos los datos o devolver solo los importantes
        i.e. fecha_medida, tb_ajustado, tt_ajustado, canal_descargas
    """
    if not minimal:
        session = declarative_base.getSession()
        result = (
            session.query(Medicion)
            .filter(
                Medicion.molino_id_bin == molino_id,
                Medicion.fecha_medida >= hora_inicio,
                Medicion.fecha_medida <= hora_final,
            )
            .order_by(Medicion.fecha_medida)
            .all()
        )
        session.close()
        return result
    else:  # caso que queremos datos minimos
        # horrible esta estructura if else pero es lo que hay
        session = declarative_base.getSession()
        result = (
            session.query(
                Medicion.fecha_medida,
                Medicion.tiempo_bueno_ajustado,
                Medicion.tiempo_tormenta_ajustado,
                Medicion.canal_descarga,
            )
            .filter(
                Medicion.molino_id_bin == molino_id,
                Medicion.fecha_medida >= hora_inicio,
                Medicion.fecha_medida <= hora_final,
            )
            .order_by(Medicion.fecha_medida)
            .all()
        )
        session.close()
        return result


def getLastHours(molino_id, last_hours, minimal=False):
    """
    toma molino_id
    y last_hours
    """

    hora_final = datetime.now()
    hora_inicio = hora_final - timedelta(hours=last_hours)

    return getBetweenHours(
        molino_id=molino_id,
        hora_inicio=hora_inicio,
        hora_final=hora_final,
        minimal=minimal,
    )
