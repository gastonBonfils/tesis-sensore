from fastapi import APIRouter, Query
from src.db.db_manager import (
    getLastHours,
    getLastMedicion,
    getBetweenHours,
    get_interval_max_and_min,
    get_last_n_entries,
    get_ultima_varios_molinos,
    get_all_molinos_activos,
    get_dashboard,
)
from datetime import datetime
from typing import List

router = APIRouter()

"""
Aca actualmente se usan
/ultimas
/dashboard

Ver de moverlas a otra ruta o modificar este bicho.

"""


# @router.get("/mediciones/horas/{molino}", tags=["mediciones"])
# def get_mediciones(molino: int, last_hours: float):
#     return getLastHours(molino_id=molino, last_hours=last_hours)


# @router.get("/mediciones/desde/{molino}", tags=["mediciones"])
# def get_desde_Fecha(molino: int, hora_inicio: datetime):
#     """
#     Toma una hora inico y te devuelve los datos entre esa hora
#     y la hora actual (del servidor)
#     Se usa en el front para obtener los datos nuevos
#     """
#     return getBetweenHours(
#         molino_id=molino, hora_inicio=hora_inicio, hora_final=datetime.now()
#     )


# @router.get("/mediciones/ultima/{molino}", tags=["mediciones"])
# def get_last_medicion(molino: int):
#     return getLastMedicion(molino_id=molino)


# @router.get("/mediciones/fechas/{molino}", tags=["mediciones"])
# def get_mediciones_entre(molino: int, hora_inicio: datetime, hora_fin: datetime):
#     return getBetweenHours(
#         molino_id=molino, hora_inicio=hora_inicio, hora_final=hora_fin
#     )


# @router.get("/mediciones/maxmin/{molino}", tags=["mediciones"])
# def get_max_min(molino: int):
#     """
#     Devuelve el maximo y el minimo de los ultimos 10 minutos
#     de la ultima hora y de las ultimas 12 horas
#     """
#     return get_interval_max_and_min(molino_id=molino)


# @router.get("/mediciones/n/{molino}", tags=["mediciones"])
# def get_n_mediciones(molino: int, n: int):
#     """
#     Devuelve las ultimas n mediciones
#     """
#     return get_last_n_entries(molino_id=molino, n=n)


@router.get("/mediciones/ultimas", tags=["mediciones"])
def get_info(molinos: List[int] = Query(...)):
    """
    Devuelve la ultima medicion de varios molinos.
    Usado por los semaforos
    """
    # molino_ids = [int(m) for m in molinos.split(",")]
    print(f"Molinos: {molinos}")
    return get_ultima_varios_molinos(molinos_id=molinos)


@router.get("/mediciones/dashboard", tags=["mediciones"])
def get_all_info(last_hours: int = 12):
    """
    Devuelve los datos de todos los molinos activos
    """
    # return get_all_molinos_activos(last_hours=last_hours)
    return get_dashboard(last_hours=last_hours)
