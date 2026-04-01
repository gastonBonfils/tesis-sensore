"""
Este archivo funciona como para ser importado por otros módulos
Capaz no es muy extenso
"""

# from db import declarative_base
# from db.models import Medicion
from datetime import datetime, timedelta
from . import declarative_base
from .models import Medicion, Control
from sqlalchemy.exc import SQLAlchemyError
import time


def uploadMedicion(
    fecha_recibido,
    molino_id_bin,
    molino_id_hex,
    tiempo_tormenta,
    tiempo_bueno,
    temp_interna,
    canal_descarga,
    rpm,
    status_sd,
    voltaje_bateria,
    fecha_medida,
    tiempo_tormenta_ajustado,
    tiempo_bueno_ajustado,
):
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
        fecha_medida=fecha_medida,
        tiempo_tormenta_ajustado=tiempo_tormenta_ajustado,
        tiempo_bueno_ajustado=tiempo_bueno_ajustado,
    )

    session = declarative_base.getSession()
    # error = 0
    try:
        session.add(nueva_medicion)
        session.commit()

        # error = 0
        return None
    except SQLAlchemyError as e:
        session.rollback()
        # error = 1
        session.close()
        return e


def getLastMedicion(molino_id):
    """
        recibe:
    molino_id (int)  : id del molino (por alguna razon anda con int nomas
        a pesar de ser una string en la db)

    devuelve:
     ultima medicion
    """
    session = declarative_base.getSession()

    result = (
        session.query(Medicion)
        .filter(Medicion.molino_id_bin == molino_id)
        .order_by(Medicion.fecha_medida.desc())
        .first()
    )
    session.close()
    return result


# TODO: crear una funcion que devuelva las ultimas N horas y la ultima hora
# dentro de la misma funcion, en vez de hacer dos consultas


"""
ZONA REFACTOR
"""


def getBetweenHours(molino_id, hora_inicio, hora_final, minimal=False):
    """
    Funcion que devuelve datos entre horas, será usada por las otras funciones
    como wrapper
    molino_id (int) : id del molino
    hora_inicio
    hora_fin
    minimal (bool)  : devolver todos los datos o devolver solo los importantes
        i.e. fecha_medida, tb_ajustado, tt_ajustado, canal_descargas
    """
    if not minimal:
        session = declarative_base.getSession()
        result = (
            session.query(Medicion)
            .filter(
                Medicion.molino_id_bin == molino_id,
                Medicion.fecha_medida >= hora_inicio,
                Medicion.fecha_medida <= hora_final,
            )
            .order_by(Medicion.fecha_medida)
            .all()
        )
        session.close()
        return result
    else:  # caso que queremos datos minimos
        # horrible esta estructura if else pero es lo que hay
        session = declarative_base.getSession()
        result = (
            session.query(
                Medicion.fecha_medida,
                Medicion.tiempo_bueno_ajustado,
                Medicion.tiempo_tormenta_ajustado,
                Medicion.canal_descarga,
                Medicion.temp_interna,
                Medicion.rpm,
            )
            .filter(
                Medicion.molino_id_bin == molino_id,
                Medicion.fecha_medida >= hora_inicio,
                Medicion.fecha_medida <= hora_final,
            )
            .order_by(Medicion.fecha_medida)
            .all()
        )
        session.close()
        return result


def getLastHours(molino_id, last_hours, minimal=False):
    """
    toma molino_id
    y last_hours
    """

    hora_final = datetime.now()
    hora_inicio = hora_final - timedelta(hours=last_hours)

    return getBetweenHours(
        molino_id=molino_id,
        hora_inicio=hora_inicio,
        hora_final=hora_final,
        minimal=minimal,
    )


def encontrar_max_min(mediciones):
    """
    Dada una lista de mediciones devuelve el maximo y el minimo.
    Ignora valores None.
    """
    if not mediciones:
        return None, None, None, None

    # Filtrar valores válidos
    tb_validos = [
        (abs(d.tiempo_bueno_ajustado), d.fecha_medida)
        for d in mediciones
        if d.tiempo_bueno_ajustado is not None
    ]

    tt_validos = [
        (abs(d.tiempo_tormenta_ajustado), d.fecha_medida)
        for d in mediciones
        if d.tiempo_tormenta_ajustado is not None
    ]

    # Si todos los valores eran None → devolver None
    max_tb = max(tb_validos) if tb_validos else None
    min_tb = min(tb_validos) if tb_validos else None

    max_tt = max(tt_validos) if tt_validos else None
    min_tt = min(tt_validos) if tt_validos else None

    return max_tb, min_tb, max_tt, min_tt


def get_interval_max_and_min(molino_id):
    """
    Dado el id del molino devuelve los maximos y los minimos de
    Ultimos 10 mins
    Ultima  1  hora
    ultimas 12 horas

    de tanto tiempo bueno como tormenta
    """

    fecha_acutal = datetime.now()
    ultimas_12 = getLastHours(molino_id=molino_id, last_hours=12, minimal=True)

    hace_una_hora = fecha_acutal - timedelta(hours=1)
    ultima_hora = [dato for dato in ultimas_12 if hace_una_hora <= dato.fecha_medida]

    hace_10_mins = fecha_acutal - timedelta(minutes=10)
    ultimos_10_mins = [
        dato for dato in ultima_hora if hace_10_mins <= dato.fecha_medida
    ]

    max_tb_12, min_tb_12, max_tt_12, min_tt_12 = encontrar_max_min(ultimas_12)
    max_tb_1, min_tb_1, max_tt_1, min_tt_1 = encontrar_max_min(ultima_hora)
    max_tb_10, min_tb_10, max_tt_10, min_tt_10 = encontrar_max_min(ultimos_10_mins)

    return {
        "horas_12": {
            "max_tb": max_tb_12,
            "min_tb": min_tb_12,
            "max_tt": max_tt_12,
            "min_tt": min_tt_12,
        },
        "hora_1": {
            "max_tb": max_tb_1,
            "min_tb": min_tb_1,
            "max_tt": max_tt_1,
            "min_tt": min_tt_1,
        },
        "mins_10": {
            "max_tb": max_tb_10,
            "min_tb": min_tb_10,
            "max_tt": max_tt_10,
            "min_tt": min_tt_10,
        },
    }


def get_last_n_entries(molino_id, n):
    """
    Dado id y n, devuelve las ultimas n entradas

    Se pretende usar para las mediciones de temp y rpm
    """
    session = declarative_base.getSession()
    result = (
        session.query(Medicion)
        .filter(Medicion.molino_id_bin == molino_id)
        .order_by(Medicion.fecha_medida.desc())
        .limit(n)
        .all()
    )
    session.close()
    return result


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


def get_ultima_varios_molinos(molinos_id=[]):
    """
    Dado una lista de molinos_id, devuelve la ultima medicion de cada uno
    con agregados

    El proposito es para los semaforos y dashboard. Por lo que devuelve
    mediciones importantes como:
    - fecha_medida
    - tiempo_tormenta_ajustado
    - tiempo_bueno_ajustado
    - canal_descarga ??
    - temp_interna
    - rpm

    Y adjunta la tabla de control de cada molino
    """
    final_result = []
    session = declarative_base.getSession()

    if molinos_id == []:
        molinos_id = get_ids_activas()

    try:
        for molino_id in molinos_id:
            result = (
                session.query(
                    Medicion.fecha_medida,
                    Medicion.tiempo_bueno_ajustado,
                    Medicion.tiempo_tormenta_ajustado,
                    Medicion.canal_descarga,
                    Medicion.temp_interna,
                    Medicion.rpm,
                )
                .filter(Medicion.molino_id_bin == molino_id)
                .order_by(Medicion.fecha_medida.desc())
                .first()
            )
            fila_control = (
                session.query(Control).filter_by(molino_id_bin=molino_id).first()
            )
            if result and fila_control:
                result_fusionado = {
                    "molino_id": molino_id,
                    "fecha_medida": result.fecha_medida,
                    "tiempo_bueno_ajustado": result.tiempo_bueno_ajustado,
                    "tiempo_tormenta_ajustado": result.tiempo_tormenta_ajustado,
                    "canal_descarga": result.canal_descarga,
                    "temp_interna": result.temp_interna,
                    "rpm": result.rpm,
                    "hora_arranque": fila_control.hora_arranque,
                }
                final_result.append(result_fusionado)

    except SQLAlchemyError as e:
        session.rollback()
        session.close()
        return e

    final_result.sort(key=lambda r: int(r.get("molino_id", 0)))

    session.close()
    return final_result


def get_all_molinos_activos(last_hours=12):
    """
    Devuelve la ultima info de todos los molinos activos
    Lo hace obteniendo que molinos tienen su ultimo dato hace menos de 12hs

    """

    # molinos_activos = []

    resultado_final = []
    fecha_actual = datetime.now()
    session = declarative_base.getSession()

    try:
        t0 = time.time()
        datos_control = session.query(Control).all()
        print(
            f"Tiempo para obtener los datos de control: {time.time() - t0:.2f} segundos"
        )
        ids_existentes = [r.molino_id_bin for r in datos_control]
        print("Datos control", datos_control)

        print("Ids existenes, ", ids_existentes)

        t0 = time.time()
        for s_molino_id in ids_existentes:
            try:
                molino_id = int(s_molino_id)
            except Exception as e:
                print(f"Fallo al castear la id de un molino {e}")
                continue
            fila_medicion = (
                session.query(Medicion)
                .filter(Medicion.molino_id_bin == molino_id)
                .order_by(Medicion.fecha_medida.desc())
                .first()
            )
            print(f"fila medicion de id {molino_id}, {fila_medicion} \n")
            # si no existe una medicion de ese molino (por alguna razon mistica)
            # seguimos al siguiente
            if not fila_medicion:
                print("pasando por el continue")
                continue

            # Verificamos si el ultimo dato fue en el rango de las ultimas horas
            # para saber si lo devolvemos o no
            print(f"{molino_id}: {fila_medicion.fecha_medida}")
            if fila_medicion.fecha_medida > fecha_actual - timedelta(hours=last_hours):
                print("Adentro del if")
                # claramente existe  una mejor forma para hacer eso
                # obtenemos su fila de control
                mi_control = (
                    session.query(Control)
                    .filter(Control.molino_id_bin == molino_id)
                    .first()
                )
                # mi_control = datos_control
                # mi_control = next(
                #     (c for c in datos_control if c.molino_id_bin == molino_id), None
                # )

                print("mi_control: ", mi_control)

                # armamos el objeto a devolver
                result_fusionado = {
                    "molino_id": fila_medicion.molino_id_bin,
                    "fecha_medida": fila_medicion.fecha_medida,
                    "tiempo_bueno_ajustado": fila_medicion.tiempo_bueno_ajustado,
                    "tiempo_tormenta_ajustado": fila_medicion.tiempo_tormenta_ajustado,
                    "canal_descarga": fila_medicion.canal_descarga,
                    "temp_interna": fila_medicion.temp_interna,
                    "rpm": fila_medicion.rpm,
                    "hora_arranque": mi_control.hora_arranque,
                }

                print("reuslt_fusionado", result_fusionado)

                resultado_final.append(result_fusionado)
        print(
            f"Tiempo total para obtener los datos de todos los molinos: {time.time() - t0:.2f} segundos"
        )

    except SQLAlchemyError as e:
        session.rollback()
        session.close()
        return e

    session.close()
    return resultado_final


def get_dashboard(last_hours=12):
    """
    Arma el dashboard. Los molinos a devolver son los que estuvieron
    activos hace al menos 12 horas

    Se usa en el dashboard inicial y creo que en los semaforos tambien
    """
    resultado_final = []
    fecha_actual = datetime.now()
    umbral_fecha = fecha_actual - timedelta(hours=last_hours)
    session = declarative_base.getSession()

    try:
        t0 = time.time()
        datos_control = session.query(Control).all()
        ids_existentes = [r.molino_id_bin for r in datos_control]
        print(f"Tiempo para obtener molinos activos: {time.time() - t0:.2f} segundos")

        for s_molino_id in ids_existentes:
            molino_id = int(s_molino_id)
            t0 = time.time()
            fila_medicion = (
                session.query(Medicion)
                .filter(Medicion.molino_id_bin == molino_id)
                .order_by(Medicion.fecha_medida.desc())
                .first()
            )
            print(f"Tiempo para obtener fila medicion: {time.time() - t0:.2f} segundos")
            # print(f"{molino_id} y {fila_medicion}")

            # si no existe la fila medicion, pasamos
            if not fila_medicion:
                continue

            # chequeamos si su ultima medicion fue en las ultimas horas
            if fila_medicion.fecha_medida > umbral_fecha:
                # obtenemos data de control especifica
                mi_control = next(
                    (c for c in datos_control if c.molino_id_bin == molino_id), None
                )
                # print(f"{molino_id}: {mi_control}")
                try:
                    fecha_arranque = mi_control.hora_arranque
                except:
                    fecha_arranque = None

                # armamos la fila
                # ultima_medicion.hora_arranque = mi_control.hora_arranque
                result_fusionado = {
                    "molino_id": fila_medicion.molino_id_bin,
                    "fecha_medida": fila_medicion.fecha_medida,
                    "tiempo_bueno_ajustado": fila_medicion.tiempo_bueno_ajustado,
                    "tiempo_tormenta_ajustado": fila_medicion.tiempo_tormenta_ajustado,
                    "tiempo_bueno": fila_medicion.tiempo_bueno,
                    "tiempo_tormenta": fila_medicion.tiempo_tormenta,
                    "canal_descarga": fila_medicion.canal_descarga,
                    "temp_interna": fila_medicion.temp_interna,
                    "rpm": fila_medicion.rpm,
                    "hora_arranque": fecha_arranque,
                }

                resultado_final.append(result_fusionado)
    except Exception as e:
        print(f"Error al armar dashboard {e}")

    session.close()
    return resultado_final
