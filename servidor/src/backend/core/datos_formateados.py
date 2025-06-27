"""
Este módulo consiste en formatear los datos de la manera que acepta el frontend
A highcharts le gustan los datos de la forma

[[fecha1, dato1], [fecha2, dato2],...]


"""

from src.db.db_manager import getLastHours, getBetweenHours, get_interval_max_and_min
from src.db.db_control_manager import get_control_info


import time


def formatData(full_data, interval_data=None, control_data=None):
    """
    Formatea la data en listas
    """
    formatted_data = {
        "fecha_medida": [],
        "tiempo_bueno_ajustado": [],
        "tiempo_tormenta_ajustado": [],
        "canal_descargas": [],
        "temp_interna": [],
        "rpm": [],
        "interval_data": [],
    }
    for entry in full_data:
        formatted_data["fecha_medida"].append(entry[0])
        formatted_data["tiempo_bueno_ajustado"].append(entry[1])
        formatted_data["tiempo_tormenta_ajustado"].append(entry[2])
        formatted_data["canal_descargas"].append(entry[3])
        formatted_data["temp_interna"].append(entry[4])
        formatted_data["rpm"].append(entry[5])

    formatted_data["interval_data"] = interval_data if interval_data else []
    formatted_data["control_info"] = control_data if control_data else []

    return formatted_data


def getLastHourFormatted(molino_id, last_hours=1):
    """
    Pasa los datos en formato
    fecha_medida = [fecha1, fecha2, ...]
    tiempo_bueno_ajustado = [dato1, dato2, ...]
        ...

    Luego en el frontend los acomodamos
    Pasarlos de la otra manera hace que tengamos mucha redundancia

    """
    t0 = time.time()

    t1 = time.time()
    full_data = getLastHours(molino_id=molino_id, last_hours=last_hours, minimal=True)
    print(f"Tiempo en obtener la data: {time.time() - t1:.2f} segundos")

    interval_data = get_interval_max_and_min(molino_id=molino_id)
    control_data = get_control_info(molino_id=molino_id)

    formatted_data = formatData(full_data, interval_data, control_data)
    print(f"Tiempo getLastHours: {time.time() - t0:.2f} segundos")
    return formatted_data


def getBetweenHoursFormatted(molino_id, hora_inicio, hora_fin):

    t0 = time.time()

    t1 = time.time()
    full_data = getBetweenHours(
        molino_id=molino_id, hora_inicio=hora_inicio, hora_final=hora_fin, minimal=True
    )
    print(f"Tiempo en obtener la data: {time.time() - t1:.2f} segundos")

    t2 = time.time()
    interval_data = get_interval_max_and_min(molino_id=molino_id)
    print(f"Tiempo en obtener intervalos: {time.time() - t2:.2f} segundos")

    t2_1 = time.time()
    control_data = get_control_info(molino_id=molino_id)
    print(f"Tiempo en obtener control info: {time.time() - t2_1:.2f} segundos")

    # t3 = time.time()
    formatted_data = formatData(full_data, interval_data, control_data)
    # print(f"Tiempo en formatear los datos: {time.time() - t3:.2f} segundos")

    print(f"Tiempo getBetweenHours: {time.time() - t0:.2f} segundos")

    return formatted_data
