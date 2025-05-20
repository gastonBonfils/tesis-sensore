"""
En este archivo se define el criterio para ver que datos pudieron ser defectuosos
"""

from db.db_control_manager import update_defective_errors
from .error_logger_config import error_logger


def check_all_fields(molino_id, data_tuple):
    """
    Cheqeua cada campo de data

    Recordar que el tipo de cada uno es string

    Cada chequeo devuelve True o falso
    Luego los que sean True se suben con el tiempo actual
    """
    try:
        (
            id,
            id_hex,
            tiempo_tormenta,
            tiempo_bueno,
            temp_interna,
            canal_descarga,
            rpm,
            dato_placa,
            voltaje_bateria,
            fecha_medida,
        ) = data_tuple
    except:
        return
        # Acá sería un error de incompleto, hay que tenelo en cuenta para despues

    error_tt = criteria_tiempos(tiempo_tormenta)
    error_tb = criteria_tiempos(tiempo_bueno)
    error_ds = criteria_tiempos(canal_descarga)
    error_temp = criteria_temp(temp_interna)
    error_rpm = criteria_rmp(rpm)
    # ver que onda los otros campos

    error_logger.debug(
        f"""Se detectaron los siguientes errores
    error_tt = {error_tt}
    error_tb = {error_tb}
    error_ds = {error_ds}
    error_temp = {error_temp}
    error_rmp = {error_rpm}
                                          """
    )

    update_defective_errors(
        molino_id=molino_id,
        error_tt=error_tt,
        error_tb=error_tb,
        error_ds=error_ds,
        error_temp=error_temp,
        error_rpm=error_rpm,
    )


def criteria_tiempos(tiempo):
    """
    Chequea un tiempo tormenta, bueno, etc

    Muchos de estos criterios son para completar
    """
    tiempo_float = float(tiempo)

    # mal_rango seria caso que este midiendo fuera del rango previsto/estudiado
    mal_rango = True

    error_logger.debug(f"Viendo tiempo: {tiempo}")
    mala_precision = tiempo.strip() == "0.0"
    return mala_precision and mal_rango


def criteria_temp(temp_interna):
    """ """
    mala_medida = temp_interna.strip() == "0.0"
    return mala_medida


def criteria_rmp(rpm):
    """ """

    mala_medida = rpm.strip() == "0"
    return mala_medida
