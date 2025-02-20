"""
Este archivo funciona como para ser importado por otros módulos
Capaz no es muy extenso
"""
from db import declarative_base
from db.models import Medicion
from datetime import datetime, timedelta
from sqlalchemy.exc import SQLAlchemyError




def uploadMedicion(fecha_recibido, molino_id_bin, molino_id_hex,
                 tiempo_tormenta, tiempo_bueno, temp_interna, canal_descarga,
                    rpm, status_sd, voltaje_bateria, fecha_medida):
    """
    sube la medicion a la db
    """

    nueva_medicion = Medicion(
        fecha_recibido=fecha_recibido,
        molino_id_bin=molino_id_bin,
        molino_id_hex=molino_id_hex,
        tiempo_tormenta=tiempo_tormenta,
        tiempo_bueno=tiempo_bueno,
        temp_interna=temp_interna,
        canal_descarga=canal_descarga,
        rpm=rpm,
        status_sd=status_sd,
        voltaje_bateria=voltaje_bateria,
        fecha_medida=fecha_medida
    )
    # with declarative_base.session as ses:
    #     try:
    #         # medicion = Medicion(**datos)
    #         ses.add(nueva_medicion)
    #         ses.commit()
    #     except SQLAlchemyError as e:
    #         ses.rollback()
    #         print(f"Error en la base de datos: {e}")
    #     finally:
    #         ses.close()  
    declarative_base.session.add(nueva_medicion)
    declarative_base.session.commit()

def getLastHours(last_hours=12):
    """
    toma las ultima 'last_hours' horas
    Por default toma las ultimas 12 horas
    """

    time_threshold = datetime.now() - timedelta(hours=last_hours)
    result = declarative_base.session.query(Medicion).filter(Medicion.fecha_medida >= time_threshold).all()
    return result
