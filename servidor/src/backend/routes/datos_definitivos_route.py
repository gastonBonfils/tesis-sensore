from datetime import datetime

from fastapi import APIRouter
from io import StringIO
from fastapi.responses import StreamingResponse

from fastapi import HTTPException
from datetime import timedelta

router = APIRouter()

from src.backend.core.datos_definitvos import (
    get_last_n_hours,
    get_between_dates,
    get_since_fecha_recibida,
)

from src.db.db_manager import get_interval_max_and_min
from src.db.db_control_manager import get_control_info
import time

"""
src/backend/datos_definitivos_route.py

Archivo donde estan los endpoints "definitivos" para el frontend

Los endpoints mas importantes son
- Obtener ultimas N horas
- Obtener datos desde cierta hora
Estos dos se usan para el gráfico a tiempo real. 
- Obtener datos entre dos fechas
Y este para obtener en un rango de fechas

Luego esta el endpoint para descargar un txt crudo
"""


def formatear_datos(full_data, interval_data=None, control_data=None):
    formatted_data = {
        "fecha_medida": [],
        "tiempo_bueno": [],
        "tiempo_tormenta": [],
        "canal_descarga": [],
        "tiempo_bueno_ajustado": [],
        "tiempo_tormenta_ajustado": [],
        "temp_interna": [],
        "rpm": [],
        "voltaje_bateria": [],
        "fecha_recibido": [],
    }
    # print("hola!!")
    for entry in full_data:
        formatted_data["fecha_medida"].append(entry.fecha_medida)
        formatted_data["tiempo_bueno"].append(entry.tiempo_bueno)
        formatted_data["tiempo_tormenta"].append(entry.tiempo_tormenta)
        formatted_data["canal_descarga"].append(entry.canal_descarga)
        formatted_data["tiempo_bueno_ajustado"].append(entry.tiempo_bueno_ajustado)
        formatted_data["tiempo_tormenta_ajustado"].append(
            entry.tiempo_tormenta_ajustado
        )
        formatted_data["temp_interna"].append(entry.temp_interna)
        formatted_data["rpm"].append(entry.rpm)
        formatted_data["voltaje_bateria"].append(entry.voltaje_bateria)
        formatted_data["fecha_recibido"].append(entry.fecha_recibido)

    formatted_data["interval_data"] = interval_data if interval_data else []
    formatted_data["control_info"] = control_data if control_data else []

    return formatted_data


@router.get("/datos/horas/{molino}", tags=["datos"])
async def get_las_n_hours_endpoint(molino: int, last_hours: float):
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
        ...
    }
    Los datos vienen ordenados
    """
    t0 = time.time()
    datos_mediciones = get_last_n_hours(molino_id=molino, n_hours=last_hours)
    print(f"Tiempo para obtener mediciones: {time.time() - t0:.2f}")
    t0 = time.time()
    interval_data = get_interval_max_and_min(molino_id=molino)
    print(f"Tiempo para obtener data intervalo: {time.time() - t0:.2f}")
    t0 = time.time()
    control_data = get_control_info(molino_id=molino)
    print(f"Tiempo para obtener control: {time.time() - t0:.2f}")
    return formatear_datos(
        full_data=datos_mediciones,
        interval_data=interval_data,
        control_data=control_data,
    )


@router.get("/datos/entre/{molino}", tags=["datos"])
async def get_between_fechas_endpoint(
    molino: int, fecha_inicio: datetime, fecha_fin: datetime
):
    """
    molino (int)       : molino id
    fecha_inicio: datetime (e.g. 2025-08-07T14:00:00)
    fecha_fin: datetime

    Pide las mediciones donde cada dato esta en una lista entre un rango de fechas
    El formato es de
    {
        "fecha_medida": [fecha1, fecha2, ...],
        "tiempo_bueno_ajustado": [tb1, tb2, ...],
        "tiempo_tormenta_ajustado": [tt1, tt2, ...],
        "canal_descargas": [cd1, cd2, ...],
        "temp_interna": [ti1, ti2, ...],
        "rpm": [rpm1, rpm2, ...],
        ...
    }
    Los datos vienen ordenados
    """
    HORAS_MAX = 192
    if fecha_fin - fecha_inicio > timedelta(hours=HORAS_MAX):
        raise HTTPException(
            status_code=400,
            detail=f"El rango de fechas no puede superar las {HORAS_MAX} horas.",
        )
    datos_mediciones = get_between_dates(
        molino_id=molino,
        fecha_inicio=fecha_inicio,
        fecha_fin=fecha_fin,
    )
    # interval_data = get_interval_max_and_min(molino_id=molino)
    # control_data = get_control_info(molino_id=molino)
    return formatear_datos(
        full_data=datos_mediciones,
        # interval_data=interval_data,
        # control_data=control_data,-
    )


@router.get("/datos/desde/{molino}", tags=["datos"])
async def get_since_fecha_medida_endpoint(
    molino: int, fecha_desde_medido: datetime, n_hours: float
):
    """
    2025-08-07T14:42:43
    """

    datos_mediciones = get_since_fecha_recibida(
        molino_id=molino, fecha_recibida_inicial=fecha_desde_medido, n_hours=n_hours
    )
    interval_data = get_interval_max_and_min(molino_id=molino)
    control_data = get_control_info(molino_id=molino)
    return formatear_datos(
        full_data=datos_mediciones,
        interval_data=interval_data,
        control_data=control_data,
    )


@router.get("/datos/txt", tags=["datos, txt"])
def exportar_mediciones_txt(molino: int, fecha_inicio: datetime, fecha_fin: datetime):

    HORAS_MAX = 48
    if fecha_fin - fecha_inicio > timedelta(hours=HORAS_MAX):
        raise HTTPException(
            status_code=400,
            detail=f"El rango de fechas no puede superar las {HORAS_MAX} horas.",
        )
    datos_mediciones = get_between_dates(
        molino_id=molino,
        fecha_inicio=fecha_inicio,
        fecha_fin=fecha_fin,
    )

    buffer = StringIO()

    for m in datos_mediciones:
        buffer.write(
            f"{m.molino_id_bin} | {m.molino_id_hex} | {m.tiempo_tormenta} | {m.tiempo_bueno} | {m.temp_interna} | {m.canal_descarga} | {m.rpm} | {m.status_sd} | {m.voltaje_bateria} | {m.fecha_medida}\n"
        )

    fecha_inicio_str = fecha_inicio.strftime("%Y_%m_%d-%H_%M")
    fecha_fin_str = fecha_fin.strftime("%Y_%m_%d-%H_%M")
    filename = f"mediciones_{fecha_inicio_str}a{fecha_fin_str}.txt"

    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/plain",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
