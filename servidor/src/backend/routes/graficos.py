from fastapi import APIRouter, Response
from src.db.db_manager import getLastHours, getLastMedicion
from src.backend.core import gen_graficos
router = APIRouter()


@router.get("/graficos/hora/{molino}", tags=["graficos"])
def get_graficos(molino: int, horas: int):
    last_1 = gen_graficos.graficoNHoras(molino=molino, hours=horas)
    return Response(content=last_1, media_type="image/png")
    # return getLastHours(molino_id=molino)

@router.get("/graficos/temperatura/{molino}", tags=["graficos"])
def get_temp_vs_rpm(molino: int, horas: int):
    temp_vs_rpm = gen_graficos.graficoTempVsRpm(molino=molino, hours=horas)
    return Response(content=temp_vs_rpm, media_type="image/png")
