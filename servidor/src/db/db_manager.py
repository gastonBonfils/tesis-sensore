"""
Este archivo funciona como para ser importado por otros módulos
Capaz no es muy extenso
"""

# from db import declarative_base
# from db.models import Medicion
from datetime import datetime, timedelta
from . import declarative_base
from .models import Medicion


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

    session.add(nueva_medicion)
    session.commit()


def getLastHours(molino_id, last_hours=12):
    """
    recibe:
    molino_id (int)  : id del molino (por alguna razon anda con int nomas
        a pesar de ser una string en la db)
    last_hours (int) : ultimas horas que toma. Por default toma las ultimas 12 horas.

    devuelve:
    result (list de Medicion) : lista de Mediciones
    """

    time_threshold = datetime.now() - timedelta(hours=last_hours)
    session = declarative_base.getSession()
    result = (
        session.query(Medicion)
        .filter(
            Medicion.fecha_medida >= time_threshold, Medicion.molino_id_bin == molino_id
        )
        .order_by(Medicion.fecha_medida)
        .all()
    )
    session.close()
    return result


def getLastHoursMinimal(molino_id, last_hours=12):
    """
    Similar a getLastHours pero solo devuelve
    fecha_medida
    tb_ajustado
    tt_ajustado
    descargas
    """
    time_threshold = datetime.now() - timedelta(hours=last_hours)
    session = declarative_base.getSession()
    result = (
        session.query(
            Medicion.fecha_medida,
            Medicion.tiempo_bueno_ajustado,
            Medicion.tiempo_tormenta_ajustado,
            Medicion.canal_descarga,
        )
        .filter(
            Medicion.fecha_medida >= time_threshold, Medicion.molino_id_bin == molino_id
        )
        .order_by(Medicion.fecha_medida)
        .all()
    )
    session.close()
    return result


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


def onlyHora(fechas_medidas):
    """
    Toma una lista de fechas medidas y las convierte en horas nomas

    recibe:
    fechas_medidas (Lista de fechas):

    devuelve:
    horas_medidas (Lista de horas)
    """

    horas_medidas = [fecha.strftime("%H:%M:%S") for fecha in fechas_medidas]
    return horas_medidas


# TODO: crear una funcion que devuelva las ultimas N horas y la ultima hora
# dentro de la misma funcion, en vez de hacer dos consultas


def getEntreHoras(molino_id, hora_inicio, hora_final):
    """
    Devuelve los datos entre ciertas hora
    recibe:
        molino_id (int) : id del molino
        hora_inicio (datetime) :
        hora_final (datetime) :
    """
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
