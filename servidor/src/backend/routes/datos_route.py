from fastapi import APIRouter

# from src.db.db_manager import
from src.backend.core.datos_formateados import (
    getLastHourFormatted,
    getBetweenHoursFormatted,
)
from datetime import datetime

router = APIRouter()


@router.get("/datos_formateados/horas/{molino}", tags=["datos"])
def get_mediciones(molino: int, last_hours: float):
    return getLastHourFormatted(molino_id=molino, last_hours=last_hours)


@router.get("/datos_formateados/fechas/{molino}", tags=["mediciones"])
def get_mediciones_entre(molino: int, hora_inicio: datetime, hora_fin: datetime):
    return getBetweenHoursFormatted(
        molino_id=molino, hora_inicio=hora_inicio, hora_fin=hora_fin
    )
