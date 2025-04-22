from fastapi import APIRouter
from src.db.db_manager import getLastHours, getLastMedicion, getBetweenHours
from datetime import datetime

router = APIRouter()


@router.get("/mediciones/horas/{molino}", tags=["mediciones"])
def get_mediciones(molino: int, last_hours: float):
    return getLastHours(molino_id=molino, last_hours=last_hours)


@router.get("/mediciones/desde/{molino}", tags=["mediciones"])
def get_desde_Fecha(molino: int, hora_inicio: datetime):
    """
    Toma una hora inico y te devuelve los datos entre esa hora
    y la hora actual (del servidor)
    Se usa en el front para obtener los datos nuevos
    """
    return getBetweenHours(
        molino_id=molino, hora_inicio=hora_inicio, hora_final=datetime.now()
    )


@router.get("/mediciones/ultima/{molino}", tags=["mediciones"])
def get_last_medicion(molino: int):
    return getLastMedicion(molino_id=molino)


@router.get("/mediciones/fechas/{molino}", tags=["mediciones"])
def get_mediciones_entre(molino: int, hora_inicio: datetime, hora_fin: datetime):
    return getBetweenHours(
        molino_id=molino, hora_inicio=hora_inicio, hora_final=hora_fin
    )
