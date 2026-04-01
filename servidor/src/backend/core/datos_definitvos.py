from datetime import datetime, timedelta

from src.db.declarative_base import declarative_base, getSession


from src.db.models import Medicion, Control
from sqlalchemy.exc import SQLAlchemyError
import time


"""
Modulo que hace las consultas a la db relacionadas a los datos. 
Los datos son devueltos como vienen, cualquier formateo se hace despues

Consultas a hacer:
- Obtener entre dos fechas por fecha_medida
    - sub caso de obtener ultimas n horas
- Obtener desde cierta fecha por fecha_recibo hasta ahora 
    (desde cierta fecha_medida)

Todas las consultas devuelven todos los datos
QUe datos mostrar queda menjado por el front para no renegar tanto aca
"""


def get_between_dates(molino_id, fecha_inicio, fecha_fin):
    """
    Funcion que devuelve datos entre horas, será usada por las otras funciones
    como wrapper
    Usa fecha_recibida
    molino_id (int) : id del molino
    fecha_inicio
    fecha_fin
    """
    session = getSession()
    result = (
        session.query(Medicion)
        .filter(
            Medicion.molino_id_bin == molino_id,
            Medicion.fecha_medida >= fecha_inicio,
            Medicion.fecha_medida <= fecha_fin,
        )
        .order_by(Medicion.fecha_medida)
        .all()
    )
    session.close()
    return result


def get_last_n_hours(molino_id, n_hours):
    """
    Funcion que devuelve las ultimas n_hours de datos, por fecha_medida
    molino_id (int) : id del molino
    n_hours (float) : ultimas n horas
    """
    fecha_final = datetime.now()
    fecha_inicio = fecha_final - timedelta(hours=n_hours)

    return get_between_dates(
        molino_id=molino_id,
        fecha_inicio=fecha_inicio,
        fecha_fin=fecha_final,
    )


def get_since_fecha_recibida(molino_id, fecha_recibida_inicial, n_hours):
    """
    Funcion que devuelve los datos desde cierta fecha_recibida, limitandolo
    a n_hours

    molino_id (int) : id del molino
    fecha_recibida_inicial (datetime) : fecha
    n_hours (float) : ultimas n horas

    Es usado por el polling del front. Ejemplo de uso:
    Son las 13:00:00, pido una hora de datos y tengo un hueco desde las
    12:15:00 a 12:30:00, que se esta rellenando de a poco. La ultima hora
    recibida son las 13:00:00, pasan 10 secs y llegan datos que rellenan desde
    las 12:29:00 a 12:30:00. Si consultara por fecha medida, no me llegan,
    por lo que consulto por fecha recibida
    SE ME HIZO QUILOMBO SEGUIR PERO SE ENTIENDE

    Ponemos el limite de n_hours porque si me estan llegando datos de ayer
    entonces se van a colar en el grafico
    """
    t0 = time.time()
    fecha_limite_medida = datetime.now() - timedelta(hours=n_hours)
    session = getSession()
    result = (
        session.query(Medicion)
        .filter(
            Medicion.molino_id_bin == molino_id,
            Medicion.fecha_recibido >= fecha_recibida_inicial,
            Medicion.fecha_medida > fecha_limite_medida,
        )
        .order_by(Medicion.fecha_medida)
        .all()
    )
    print(f"Tiempo en consultar consulta rara {time.time() - t0:.2f} s")
    session.close()
    return result
