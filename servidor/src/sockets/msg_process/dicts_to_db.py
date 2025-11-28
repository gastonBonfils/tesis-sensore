"""
sockets/msg_process/msg_to_data.py

Modulo encargado de agarrar los diccionarios de msg_to_data.py e interpretarlos
para subirlos a db o descartarlos

"""

#
from db.models import Medicion, Control
from db.db_control_manager import update_hora_arranque
from db import declarative_base
from sqlalchemy.exc import SQLAlchemyError


#
from sockets.logger import logger
from sockets.offsets import (
    aplicar_ambos_ajustes_tiempo_bueno,
    aplicar_ambos_ajustes_tormenta,
)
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

from ajustes.procesador_ajustes import (
    # generar_datos,
    json_a_funcion,
    validar_expresion,
    caso_a_funcion,
    get_funcion_ajuste,
)


def upload_data_normal(data_dict: dict):
    """
    Funcion encarga de generar el modelo de medicion y subirlo

    Primero debe realizar los ajustes
    """
    try:
        id = int(data_dict[ID])
        # t_temperatura = float(data_dict[TEMP_INTERNA])
        x_canal_tormenta = float(data_dict[TIEMPO_TORMENTA])
        x_canal_bueno = float(data_dict[TIEMPO_BUENO])
    except Exception as e:
        logger.critical(f"Hubo un error casteando los canales {data_dict} | {e}")
        return -1

    try:
        h_tormenta, h_bueno = get_funcion_ajuste(sensor_id=id)
        # tiempo_bueno_ajustado = aplicar_ambos_ajustes_tiempo_bueno(
        #     x_canal_bueno=x_canal_bueno,
        #     molino=id,
        # )
        # tiempo_tormenta_ajustado = aplicar_ambos_ajustes_tormenta(
        #     x_canal_tormenta=x_canal_tormenta,
        #     molino=id,
        # )
        tiempo_bueno_ajustado = h_bueno(x_canal_bueno)
        tiempo_tormenta_ajustado = h_tormenta(x_canal_tormenta)

    except Exception as e:
        logger.critical(f"Hubo un errro al aplicar los ajustes | {data_dict} | {e}")
        return -1

    # En caso de agregas mas datos, modificar aca
    medicion_a_subr = Medicion(
        fecha_recibido=data_dict[FECHA_RECIBIDO],
        molino_id_bin=data_dict[ID],
        molino_id_hex=data_dict[ID_HEX],
        tiempo_tormenta=data_dict[TIEMPO_TORMENTA],
        tiempo_bueno=data_dict[TIEMPO_BUENO],
        temp_interna=data_dict[TEMP_INTERNA],
        canal_descarga=data_dict[CANAL_DESCARGA],
        rpm=data_dict[RPM],
        status_sd=data_dict[DATO_PLACA],
        voltaje_bateria=data_dict[VOLTAJE_BATERIA],
        fecha_medida=data_dict[FECHA_MEDIDA],
        tiempo_tormenta_ajustado=tiempo_tormenta_ajustado,
        tiempo_bueno_ajustado=tiempo_bueno_ajustado,
    )
    session = declarative_base.getSession()
    # error = 0
    try:
        session.add(medicion_a_subr)
        session.commit()

        # error = 0
        return 0
    except SQLAlchemyError as e:
        session.rollback()
        # error = 1
        # session.close()
        # return e
        # ses
        return -1


def interpret_control_data(data_dict: dict):
    """
    Agarra el diccionario de control y lo "interpreta".
    Al momento de escribir esto, lo unico que hago es actualizar la fecha de
    arranque xd.
    """
    fecha_arranque = data_dict[FECHA_ARRANQUE]
    # logger.info(f"Data_dict = {data_dict}")
    id = data_dict[ID]
    session = declarative_base.getSession()

    try:
        fila = session.query(Control).filter_by(molino_id_bin=id).first()

        if fila:
            fila.hora_arranque = fecha_arranque
            session.commit()
            return 0
        else:
            logger.critical(f"No se encontró la fila control")
            return -1

    except SQLAlchemyError as e:
        session.rollback()
        # session.close()
        logger.critical(f"Error al actualizar hora arranque: {e}")
        return -1
        # return e


def dicts_to_db(data_dict: dict):
    """
    Se le pasa el diccionario, ve de que tipo es y toma decision

    Devuelve si hubo error (pero por ahora no se hace nada con eso)

    """

    # por ahora si es de error, se ignoran
    if data_dict[TIPO] in [RUIDO, ERROR_NORMAL, ERROR_CONTROL]:
        return -1
    elif data_dict[TIPO] == NORMAL:
        err = upload_data_normal(data_dict=data_dict)
        return err
    elif data_dict[TIPO] == CONTROL:
        err = interpret_control_data(data_dict=data_dict)
        return err
