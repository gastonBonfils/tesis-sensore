from fastapi import APIRouter, Response
from src.backend.core import gen_graficos, offsets_json
from datetime import datetime

router = APIRouter()

"""
Este bicho de código queda obsoleto. Se deja por debuggeo capaz
"""


@router.get("/graficos/hora/{molino}", tags=["graficos"])
def get_graficos(molino: int, horas: int, ajustar: bool = False):
    last_1 = gen_graficos.wrapper_graficoNHoras(
        molino=molino, horas=horas, ajustar=ajustar
    )
    return Response(content=last_1, media_type="image/png")
    # return getLastHours(molino_id=molino)


@router.get("/graficos/temperatura/{molino}", tags=["graficos"])
def get_temp_vs_rpm(molino: int, horas: int):
    temp_vs_rpm = gen_graficos.graficoTempVsRpm(molino=molino, hours=horas)
    return Response(content=temp_vs_rpm, media_type="image/png")


@router.get("/graficos/fechas/{molino}", tags=["graficos"])
def get_entre_fechas(
    molino: int,
    fecha_inicio: datetime,
    fecha_fin: datetime,
    ajustar: bool = False,
    piso_descargas: int = 400,
):
    graficaso = gen_graficos.wrapper_graficoEntreHoras(
        molino, fecha_inicio, fecha_fin, ajustar, piso_descargas
    )
    return Response(content=graficaso, media_type="image/png")


# @router.get("/graficos/ajuste/{molino}", tags=["graficos"])
# # 11 de marzo entre las 18 y las 19
# # 2025-03-11T18:00:00
# # 2025-03-11T19:00:00
# def get_grafico_ajustado(molino: int, hora_inicio: datetime, hora_fin: datetime):
#     graph_ajustado = gen_graficos.graficoAjustado(
#         molino=molino, hora_inicio=hora_inicio, hora_fin=hora_fin
#     )
#     return Response(content=graph_ajustado, media_type="image/png")


# @router.get("/graficos/ajuste_ultimo/{molino}", tags=["graficos"])
# # 11 de marzo entre las 18 y las 19
# # 2025-03-11T18:00:00
# # 2025-03-11T19:00:00
# def get_grafico_ajustado(molino: int, hours: int):
#     graph_ajustado = gen_graficos.graficoAjutadoUltimasHoras(molino=molino, hours=hours)
#     return Response(content=graph_ajustado, media_type="image/png")


# @router.get("/graficos/ajuste/prueba/{molino}", tags=["graficos"])

# def hacer_prueba(molino: int, hora_inicio: datetime, hora_fin : datetim):
#     res = offsets_json.prueba_ruta()
#     return str(res)
