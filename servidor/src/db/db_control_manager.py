from datetime import datetime, timedelta
from . import declarative_base
from .models import Medicion, Control
from sqlalchemy import func
from sqlalchemy.exc import SQLAlchemyError
import time


def initControlRow(molino_id):
    """
    Toma la id de un molino y crea su entrada en la tabla de control
    si es que no existe
    """
    print(f"Iniciando fila de control para {molino_id}")

    session = declarative_base.getSession()
    # Primero chequeo si existe la fila para esa id
    # Suponé que querés agregar un `Molino` solo si no existe con cierto ID
    existe = session.query(Control).filter_by(molino_id_bin=molino_id).first()

    if existe:
        return None

    else:
        # Si no existe, la creo
        control_vacio = Control(
            molino_id_bin=molino_id,
            hora_arranque=None,
            error_id_clash=None,
            error_timeout=None,
            error_tiempo_tormenta=None,
            error_tiempo_bueno=None,
            error_temp_interna=None,
            error_canal_descarga=None,
            error_rpm=None,
            error_status_sd=None,
            error_voltaje_bateria=None,
        )
        try:
            session.add(control_vacio)
            session.commit()
            print(f"Se inició con éxito{molino_id}")
        except SQLAlchemyError as e:
            session.rollback()
            session.close()
            return e


def update_hora_arranque(molino_id, hora_nueva=None):
    """
    Actualiza la hora de arranque en la tabla de control
    Llamado con datetime.now() cuando se inicia el molino y
    llamado con null cuando se desconecta
    """

    session = declarative_base.getSession()

    try:
        fila = session.query(Control).filter_by(molino_id_bin=molino_id).first()

        if fila:
            fila.hora_arranque = hora_nueva
            session.commit()

        return None
    except SQLAlchemyError as e:
        session.rollback()
        session.close()
        return e


def update_defective_errors(
    molino_id,
    error_tt=False,
    error_tb=False,
    error_ds=False,
    error_temp=False,
    error_rpm=False,
):
    """
    Segun que sea true o false marca
    """
    hora_acutal = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    session = declarative_base.getSession()

    try:
        fila = session.query(Control).filter_by(molino_id_bin=molino_id).first()

        if fila:
            # vamos error por error y marcamos la hora actual si hubo error
            # sino lo dejamos igual
            fila.error_tiempo_tormenta = (
                hora_acutal if error_tt else fila.error_tiempo_tormenta
            )
            fila.error_tiempo_bueno = (
                hora_acutal if error_tb else fila.error_tiempo_bueno
            )
            fila.error_canal_descarga = (
                hora_acutal if error_ds else fila.error_canal_descarga
            )
            fila.error_temp_interna = (
                hora_acutal if error_temp else fila.error_temp_interna
            )
            fila.error_rpm = hora_acutal if error_rpm else fila.error_rpm
            session.commit()

        return None
    except SQLAlchemyError as e:
        session.rollback()
        session.close()
        return e


def update_timeout_error(molino_id):
    hora_acutal = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    session = declarative_base.getSession()

    try:
        fila = session.query(Control).filter_by(molino_id_bin=molino_id).first()

        if fila:
            # vamos error por error y marcamos la hora actual si hubo error
            # sino lo dejamos igual
            fila.error_timeout = hora_acutal
            session.commit()

        return None
    except SQLAlchemyError as e:
        session.rollback()
        session.close()
        return e


def update_id_clash_error(molino_id):
    hora_acutal = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    session = declarative_base.getSession()

    try:
        fila = session.query(Control).filter_by(molino_id_bin=molino_id).first()

        if fila:
            # vamos error por error y marcamos la hora actual si hubo error
            # sino lo dejamos igual
            fila.error_id_clash = hora_acutal
            session.commit()

        return None
    except SQLAlchemyError as e:
        session.rollback()
        session.close()
        return e


def get_control_info(molino_id):
    """
    Dado un molino_id devuelve
    La tabla de control + la fecha del ultimmo mensaje enviado por ese moli
    """
    session = declarative_base.getSession()

    try:
        fila = session.query(Control).filter_by(molino_id_bin=molino_id).first()
        if not fila:
            session.close()
            return None

        try:
            # voy a hacer una truchada
            # en teoria es ultima fecha recibida (si lo pensas es correcto
            # ya que tamos hablando del uptime del molino, no del ultimo dato)
            # pero como los molinos no viajan en el tiempo (por ahora)
            # voy a poner ultima fecha_medida
            # UPDATE: no anduvo
            t0 = time.time()
            ultima_fecha_recibida = (
                session.query(Medicion.fecha_medida)
                .filter(Medicion.molino_id_bin == molino_id)
                .order_by(Medicion.fecha_medida.desc())
                .limit(1)
                .scalar()
            )
            print(
                f"Tiempo para obtener la ultima fecha recibida: {time.time() - t0:.2f} segundos"
            )
            # ultima_fecha_recibida = None
        except:
            ultima_fecha_recibida = None
        # 3. Añadirla como atributo dinámico a `fila`
        fila.ultima_fecha_recibida = (
            ultima_fecha_recibida  # ¡Ahora parece parte del modelo!
        )
        session.close()

        return fila  # Devuelve el objeto con el nuevo campo

    except SQLAlchemyError as e:
        session.rollback()
        session.close()
        return e


def get_ids_activas(hours=24):
    """
    Devuelve los ids de los molinos que tuvieron mediciones en las ultimas `hours` horas
    """
    session = declarative_base.getSession()
    tiempo_limite = datetime.now() - timedelta(hours=hours)

    try:
        ids = (
            session.query(Medicion.molino_id_bin)
            .filter(Medicion.fecha_medida >= tiempo_limite)
            .distinct()
            .all()
        )
        session.close()
        # ids es una lista de tuplas, asi que la transformo a lista simple
        ids_lista = [id_tuple[0] for id_tuple in ids]
        return ids_lista

    except SQLAlchemyError as e:
        session.rollback()
        session.close()
        return e
