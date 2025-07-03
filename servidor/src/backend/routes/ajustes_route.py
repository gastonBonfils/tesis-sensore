from fastapi import APIRouter
from typing import Any
from pydantic import BaseModel
from pathlib import Path
from datetime import datetime
import json

router = APIRouter()

offsets_dir = Path(__file__).resolve().parent.parent.parent / "sockets" / "offsets"


class AjustesRequest(BaseModel):
    sensorId: int
    ajustes: dict[str, Any]  # puede ser más específico si querés


@router.post("/ajustes/subir", tags=["ajustes"])
async def subir_ajustes(payload: AjustesRequest):
    """
    Subir ajustes para un sensor específico.

    - **sensorId**: ID del sensor al que se le aplicarán los ajustes.
    - **ajustes**: Diccionario con los ajustes a aplicar.
    """

    sensor_id = payload.sensorId
    ajustes = payload.ajustes
    # Aquí podrías procesar los ajustes, guardarlos en la base de datos, etc.

    nombre_archivo = f"offset_{sensor_id}.json"
    print(f"Ajustes> nombre final {nombre_archivo}")

    se_piso_nombre = False

    # Chequemos si existe un archivo con ese nombre
    ruta_final = offsets_dir / nombre_archivo
    if ruta_final.exists():
        print(f"Ajustes> El archivo {nombre_archivo} ya existe. Se renombrará.")
        # Renombramos el archivo para evitar sobrescribirlo
        # Le ponemos la fecha, hora y minuto actual
        timestamp = datetime.now().strftime("%Y%m%d_%H%M")
        nuevo_nombre = f"offset_{sensor_id}_{timestamp}.json"
        nuevo_archivo = offsets_dir / nuevo_nombre
        ruta_final.rename(nuevo_archivo)
        print(f"Ajustes> Archivo renombrado a {nuevo_nombre}")
        se_piso_nombre = True
    else:
        print(f"Ajustes> El archivo {nombre_archivo} no existe, se creará uno nuevo.")
        # Guardamos los ajustes en el archivo

    # se guarda en ambos casos
    with open(ruta_final, "w") as file:

        json.dump(ajustes, file, indent=4)
        print(f"Ajustes> Ajustes guardados en {ruta_final}")

    return {
        "message": "Ajustes subidos correctamente",
        "sensorId": sensor_id,
        "ajustes": ajustes,
        "archivo": str(ruta_final),
        "sePisoNombre": se_piso_nombre,
    }
