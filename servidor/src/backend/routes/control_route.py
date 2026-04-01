from fastapi import APIRouter, Query
from typing import List
from datetime import datetime

from src.db.db_manager import get_ultima_varios_molinos
from src.db.db_control_manager import get_control_info, get_ids_activas

router = APIRouter()


@router.get("/control/{molino}", tags=["control"])
def get_control(molino: int):
    """
    Endpoint de control. Por ahora no tiene un uso en el frontend. Lo uso para
    debuggear desde el api-.../docs
    """
    return get_control_info(molino_id=molino)


@router.get("/control/semaforo/full", tags=["control", "semaforo"])
def get_info():
    """
    Devuelve la ultima medicion de varios molinos.
    Usado por los semaforos
    """
    # molino_ids = [int(m) for m in molinos.split(",")]
    return get_ultima_varios_molinos()


@router.get("/control/semaforo/ids", tags=["control", "semaforo"])
def get_semaforo_ids():
    """
    Funcion que devuelve los ids de los molinos activos en las ultimas 24 hs

    Yo la llamo y por ejemplo me devuelve

    [5, 8, 9]
    """
    return get_ids_activas()
