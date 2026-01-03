"""
sockets/msg_process/msg_to_data.py
Este modulo esta centrado en transformar el mensaje (desde los bytes) a los
diccionarios de data (antes de subir los datos)
Buscamos idealemnte que cuando queramos subir los datos a la db, no tengamos
ningun error i.e. aca hacemos toda la validacion

"""

#
import datetime
import struct

#

#
from sockets.logger import logger

from sockets.msg_process.constants import (
    TIPO,
    ID,
    ID_HEX,
    TIEMPO_TORMENTA,
    TIEMPO_BUENO,
    TEMP_INTERNA,
    CANAL_DESCARGA,
    RPM,
    DATO_PLACA,
    VOLTAJE_BATERIA,
    FECHA_MEDIDA,
    FECHA_RECIBIDO,
    FECHA_ARRANQUE,
    FECHA_ERROR,
    PORCENTAJE_FAT,
    PORCENTAJE_LFS,
    DATOS_PENDIENTES,
    # Declaro estas constantes para minimizar errores
    CANT_DATOS_NORMAL,
    CANT_DATOS_CONTROL,
    # Constantes de dict
    RUIDO,
    NORMAL,
    CONTROL,
    ERROR_NORMAL,
    ERROR_CONTROL,
)


def dict_ruido():
    """Funcion encargada de generar los dict de ruido"""
    d = {
        "tipo": RUIDO,
        "id": None,
    }
    return d


# ---- Dicts Control --------


def dict_error_control():
    """"""
    d = {
        "tipo": ERROR_CONTROL,
        "id": None,
    }
    return d


def dict_control(data, address):
    """
    Funcion encargada de generar los dict control

    data[0] = " c "
    data[1] = id
    data[2] = id_hex
    data[3] = fecha_arranque
    data[4] = fecha_error
    data[5] = porcentaje_fat
    data[6] = porcentaje_lfs
    data[7] = datos_pendientes
    """

    if len(data) != CANT_DATOS_CONTROL:
        logger.warning(f"{address} Mensaje de Coontrol incompleto")
        return dict_error_control()

    try:
        percent_fat = int(data[5])
    except:
        percent_fat = None
    try:
        percent_lfs = int(data[6])
    except:
        percent_lfs = None
    try:
        archivos_pendientes = int(data[7])
    except:
        archivos_pendientes = None

    try:
        current_date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        d = {
            TIPO: CONTROL,
            ID: int(data[1]),
            ID_HEX: data[2],
            FECHA_ARRANQUE: data[3],
            FECHA_ERROR: data[4],
            PORCENTAJE_FAT: percent_fat,
            PORCENTAJE_LFS: percent_lfs,
            DATOS_PENDIENTES: archivos_pendientes,
            FECHA_RECIBIDO: current_date,
        }
    except Exception as e:
        logger.warning(
            f"{address} Error generando dict de control: DATA: {data} - EXC: {e}"
        )
        return dict_error_control()

    return d


# --------- Dicts Normal -----------


def dict_error_normal():
    d = {
        "tipo": ERROR_NORMAL,
        "id": None,
    }
    return d


def dict_normal(data, address):
    """ """

    d: dict = {}
    if len(data) != CANT_DATOS_NORMAL:
        logger.warning(f"{address} Mensaje normal incompleto")
        d = dict_error_normal()
        return d

    try:
        current_date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        d = {
            TIPO: NORMAL,
            ID: int(data[0]),
            ID_HEX: data[1],
            TIEMPO_TORMENTA: float(data[2]),
            TIEMPO_BUENO: float(data[3]),
            TEMP_INTERNA: float(data[4]),
            CANAL_DESCARGA: float(data[5]),
            RPM: int(data[6]),
            DATO_PLACA: data[7],
            VOLTAJE_BATERIA: float(data[8]),
            FECHA_MEDIDA: data[9],
            FECHA_RECIBIDO: current_date,
        }

    except Exception as e:
        logger.warning(
            f"{address} Error generando dict de NORMAL: DATA: {data} - EXC: {e}"
        )
        # return dict_error_normal()
        d = dict_error_normal()

    return d


def classify_msg(msg, address, print_counter):
    """
    Clasifica el mensaje y devuelve un diccionario dependiendo que tipo de msg
    fue recibido.

    Todos los dict van a tener un campo de "id". En el retorno si hay un error
    se le actualiza la id si es conocida. Sino se ignora y ya.

    # Si es ruido (e.g. 23KLSDKFLSAJDFLKASD)
    dict = {
        "tipo": "ruido"
        "id": None         # El campo id se agrega por si sucede durante una
    }                      # conexión conocida
    Este tipo de error sucede cuando hay un error al dividir | (o falla unpack)

    # Si es data normal (e.g. 55 | ... | 200.23 | ... )
    dict = {
        "tipo" : "normal"
        "id" : 55
        "id_hex" : ...
        "tiempo_tormenta" : ...
        "tiempo_bueno" : ...
        ...
    }
    Sucede cuando no es control y len(data) = CANT_DATOS

    # Si es data control (e.g. c | 55 | ... | 2025-....)
    dict = {
        "tipo" : "control"
        "id" : 55
        ....
    }
    Sucede cuadno data[0].strip() = "c"

    # Si hay un error de que incompleto si len(data) != CANT_DATA
    dict = {
        "tipo": "data_incompleta"   # mejor usar una constante
        "id": None                  #Para completar
    }

    # Si hay un error que falta un campo (no se como puede ocurrir)
    dict = {
        "tipo" : MISSING_FIELD
        "id" : None
    }
    """
    msg_size = len(msg)
    format = str(msg_size) + "s"
    try:
        # unpack se encarga de "transformar" el dato a string
        unpacked_msg = struct.unpack(format, msg)
    except Exception as e:
        # Caso de error en procesarlo
        logger.warning(f"{address} Error en desempaquetar un mensaje {msg}, {e}")
        # logger.info(f"{address} | Ruido | RECV [{msg_size}]: {str(unpacked_msg[0])}")
        return dict_ruido()

    # Dividimos el mensaje
    try:
        data_dividia = msg.decode("utf-8").split("|")
    except Exception as e:
        # Esta excepcion sucede sii no hay ningun | en el mensaje
        logger.warning(f"{address} Error al dividir el mensaje: `{msg}`, {e}")
        logger.info(f"{address} | Ruido | RECV [{msg_size}]: {str(unpacked_msg[0])}")
        return dict_ruido()

    # Ahora podemos asumir que el mensaje es "algo razonable"

    # Primero vemos si es de control
    if data_dividia[0].strip() == "c":
        logger.info(f"{address} | Control | RECV [{msg_size}]: {str(unpacked_msg[0])}")
        return dict_control(data=data_dividia, address=address)

    if len(data_dividia) != 10:
        logger.info(
            f"{address} | Incompleto | RECV [{msg_size}]: {str(unpacked_msg[0])}"
        )
        return dict_ruido()

    # si no es control, asusimos que es normal
    if print_counter <= 0:
        logger.info(f"{address} | Normal | RECV [{msg_size}]: {str(unpacked_msg[0])}")
    else:
        logger.debug(f"{address} | Normal | RECV [{msg_size}]: {str(unpacked_msg[0])}")
    return dict_normal(data=data_dividia, address=address)
