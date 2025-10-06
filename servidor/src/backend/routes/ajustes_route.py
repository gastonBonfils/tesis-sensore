from fastapi import APIRouter
from typing import Any
from pydantic import BaseModel
from pathlib import Path
from datetime import datetime
import json
import numpy as np

from src.ajustes.procesador_ajustes import (
    # generar_datos,
    json_a_funcion,
    validar_expresion,
)

router = APIRouter()

"""
Ruta de ajustes. En este archivo se encuentran los endpoints relacionados a ajustes
- post para subir los ajustes
- get para obtrener los ajustes

"""

offsets_dir = Path(__file__).resolve().parent.parent.parent / "sockets" / "offsets"


class AjustesRequest(BaseModel):
    sensorId: int
    ajustes: dict[str, Any]  # puede ser más específico si querés


# @router.post("/ajustes/subir", tags=["ajustes"])
# async def subir_ajustes(payload: AjustesRequest):
#     """
#     Subir ajustes para un sensor específico.

#     - **sensorId**: ID del sensor al que se le aplicarán los ajustes.
#     - **ajustes**: Diccionario con los ajustes a aplicar.
#     """

#     sensor_id = payload.sensorId
#     ajustes = payload.ajustes
#     # Aquí podrías procesar los ajustes, guardarlos en la base de datos, etc.

#     nombre_archivo = f"offset_{sensor_id}.json"
#     print(f"Ajustes> nombre final {nombre_archivo}")

#     se_piso_nombre = False

#     # Chequemos si existe un archivo con ese nombre
#     ruta_final = offsets_dir / nombre_archivo
#     if ruta_final.exists():
#         print(f"Ajustes> El archivo {nombre_archivo} ya existe. Se renombrará.")
#         # Renombramos el archivo para evitar sobrescribirlo
#         # Le ponemos la fecha, hora y minuto actual
#         timestamp = datetime.now().strftime("%Y%m%d_%H%M")
#         nuevo_nombre = f"offset_{sensor_id}_{timestamp}.json"
#         nuevo_archivo = offsets_dir / nuevo_nombre
#         ruta_final.rename(nuevo_archivo)
#         print(f"Ajustes> Archivo renombrado a {nuevo_nombre}")
#         se_piso_nombre = True
#     else:
#         print(f"Ajustes> El archivo {nombre_archivo} no existe, se creará uno nuevo.")
#         # Guardamos los ajustes en el archivo

#     # se guarda en ambos casos
#     with open(ruta_final, "w") as file:

#         json.dump(ajustes, file, indent=4)
#         print(f"Ajustes> Ajustes guardados en {ruta_final}")

#     return {
#         "message": "Ajustes subidos correctamente",
#         "sensorId": sensor_id,
#         "ajustes": ajustes,
#         "archivo": str(ruta_final),
#         "sePisoNombre": se_piso_nombre,
#     }


# @router.get("/ajustes/pedir", tags=["ajustes"])
# async def pedir_ajustes(molino_id: int):
#     """
#     Pide el archivo de ajustes crudo del id que se le pase
#     """
#     nombre_archivo = f"offset_{molino_id}.json"
#     ruta_final = offsets_dir / nombre_archivo

#     # distinguimos si existe o no. Esto es porque si no existe usamos
#     # el ajuste del 1 por default
#     if not ruta_final.exists():
#         print("La ruta del json NO existe")
#         ruta_final = offsets_dir / "offset_1.json"

#     print(f"levantando de {ruta_final}")
#     with open(ruta_final, "r", encoding="utf-8") as f:
#         datos = json.load(f)
#     return datos


# ---- funciones nuevas


# Validar expresion
@router.get("/ajustes/validar_expresion", tags=["ajustes"])
async def validar_expresion_route(expr_string: str):
    """
    Ruta para validar expresion. Se usa en:
    - chequeos a mano
    - para validar cada cuadrito de texto al cargar la funcion
    """
    err, res = validar_expresion(expresion_string=expr_string)
    # err es 0 si todo bien
    #        1 si todo mal
    # res es la fun si todo bien
    #        la excepcion si todo mal
    return err, str(res)


class AjustesRequest(BaseModel):
    sensorId: int
    ajustes: dict[str, Any]  # puede ser más específico si querés
    canal: str


@router.post("/ajustes/subir", tags=["ajustes"])
async def subir_ajustes(payload: AjustesRequest):
    """
    La lógica de esto debe ser

    err, h, g = json_a_funcion(json)

    Si err != TODO_OK:
        no subo el json, devuelvo los errores

    Si err == TODO_OK:
        subo el json

    """
    ...


# --
@router.post("/ajustes/datos_prueba", tags=["ajustes"])
async def pedir_datos_prueba(payload: AjustesRequest):
    """
    Genera datos de ejemplos a partir de un json.
    Se usa para generar los graficos de prueba en el front

    """
    ajustes_json = payload.ajustes
    canal = payload.canal
    err, h_tormenta, h_bueno = json_a_funcion(ajustes_json)

    if err != 0:
        print("Error al pedir datos", h_tormenta)
        return None

    x_vals = np.linspace(-3000, 3000, 8000)
    y_vals = []
    if canal == "tormenta":
        y_vals = [h_tormenta(x) for x in x_vals]
    else:
        y_vals = [h_bueno(x) for x in x_vals]

    # Combinar en pares [x, y]
    xy_pairs = [[x, y] for x, y in zip(x_vals, y_vals)]

    # Ahora xy_pairs es de la forma [[x1,y1], [x2,y2], ...]
    return xy_pairs


# return x_vals, y_vals
