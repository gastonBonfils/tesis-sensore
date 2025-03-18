import json
import os

RUTA_JSONS = os.path.join("src", "backend", "core", "offsets")


def cargar_ajustes(molino):
    """
    toma
    molino (str) : id del molino en string

    devuelve el json cargado
    """
    ruta_final = os.path.join(RUTA_JSONS, f"offset_{molino}.json")
    with open(ruta_final, "r") as archivo:
        return json.load(archivo)


# def aplicar_ajuste
