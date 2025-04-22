from fastapi import APIRouter

# from src.db.db_manager import
from src.backend.core.datos_formateados import getLastHoursMinimal
from datetime import datetime

router = APIRouter()


@router.get("/datos_formateados/horas/{molino}", tags=["datos"])
def get_mediciones(molino: int, last_hours: float):
    return getLastHoursMinimal(molino_id=molino, last_hours=last_hours)
