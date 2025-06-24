"""
Este módulo consiste en formatear los datos de la manera que acepta el frontend
A highcharts le gustan los datos de la forma

[[fecha1, dato1], [fecha2, dato2],...]


"""

from src.db.db_manager import getLastHours, getBetweenHours, get_interval_max_and_min
from src.db.db_control_manager import get_control_info


def get_datos_viejos_entre_fechas(molino_id, hora_inicio, hora_fin):
    """
    args
        molino_id (int) :
        hora_inicio (datetime)
        hora_fin (datetime)

    Retorna la los datos formateados

    Usa la funcion getBetweenHours previo a formatear los datos

    Se usa en el llamado del grafico de fechas

    Devuelve los datos en la forma

    {
        "fecha_medida": [...],
        "fecha_recibido": [...]

        "tiempo_bueno": [...],
        "tiempo_tormenta": [...],
        "canal_descarga": [...],

        "tiempo_bueno_ajustado": [...],
        "tiempo_tormenta_ajustado": [...]

        "temp_interna": [...],
        "rpm": [...]
        "voltaje_bateria": [...],


        Estos datos se ignoran
        "molino_id_bin": "09 ",
        "status_sd": ,
        "molino_id_hex": " abbaffffabbaffffabbaffff ",

    }
    """
    full_data = getBetweenHours(
        molino_id=molino_id, hora_inicio=hora_inicio, hora_final=hora_fin, minimal=False
    )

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
    }
    print("hola!!")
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

        # print(entry)

    return formatted_data
