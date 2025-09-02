from fastapi import APIRouter

# from src.db.db_manager import
from src.db.db_control_manager import get_control_info
from datetime import datetime

router = APIRouter()


@router.get("/control/{molino}", tags=["control"])
def get_control(molino: int):
    """
    Endpoint de control. Por ahora no tiene un uso en el frontend. Lo uso para
    debuggear desde el api-.../docs
    """
    return get_control_info(molino_id=molino)
