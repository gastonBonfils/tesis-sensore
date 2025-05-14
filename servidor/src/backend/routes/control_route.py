from fastapi import APIRouter

# from src.db.db_manager import
from src.db.db_control_manager import get_control_info
from datetime import datetime

router = APIRouter()


@router.get("/control/{molino}", tags=["control"])
def get_control(molino: int):
    return get_control_info(molino_id=molino)
