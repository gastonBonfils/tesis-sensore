from fastapi import APIRouter
from src.db.db_manager import getLastHours, getLastMedicion
router = APIRouter()

router.get("/mediciones/horas/{molino}", tags=["mediciones"])
def get_mediciones(molino: int, last_hours : int):
    return getLastHours(molino_id=molino, last_hours=last_hours)
    
@router.get("/mediciones/ultima/{molino}", tags=["mediciones"])
def get_last_medicion(molino: int):
    return getLastMedicion(molino_id=molino)
