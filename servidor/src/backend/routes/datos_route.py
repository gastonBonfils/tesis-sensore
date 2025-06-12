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
    """
    molino (int)       : molino id
    last_hours (float) : horas a pedir desde ahora

    Pide las mediciones donde cada dato esta en una lista desde las ultimas last_hours
    El formato es de
    {
        "fecha_medida": [fecha1, fecha2, ...],
        "tiempo_bueno_ajustado": [tb1, tb2, ...],
        "tiempo_tormenta_ajustado": [tt1, tt2, ...],
        "canal_descargas": [cd1, cd2, ...],
        "temp_interna": [ti1, ti2, ...],
        "rpm": [rpm1, rpm2, ...],

    }

    Los datos vienen ordenados
    """
    return getLastHourFormatted(molino_id=molino, last_hours=last_hours)


@router.get("/datos_formateados/fechas/{molino}", tags=["datos"])
def get_mediciones_entre(molino: int, hora_inicio: datetime, hora_fin: datetime):
    """
    Similar a /datos_formateados/horas/
    pero indicando rango de fechas
    """
    return getBetweenHoursFormatted(
        molino_id=molino, hora_inicio=hora_inicio, hora_fin=hora_fin
    )


@router.get("/datos_formateados/desde/{molino}", tags=["datos"])
def get_mediciones_desde(molino: int, hora_inicio: datetime):
    """
    Toma una hora inico y te devuelve los datos entre esa hora
    y la hora actual (del servidor)
    Se usa en el front para obtener los datos nuevos
    """
    return getBetweenHoursFormatted(
        molino_id=molino, hora_inicio=hora_inicio, hora_fin=datetime.now()
    )
