import logging
from logging.handlers import TimedRotatingFileHandler
import socket
import datetime
import struct
import threading
import multiprocessing
import time
import os
from db.db_manager import uploadMedicion
from db.db_control_manager import initControlRow, update_hora_arranque

from sockets.offsets import (
    aplicar_ambos_ajustes_tiempo_bueno,
    aplicar_ambos_ajustes_tormenta,
)

from sockets.error_handler import (
    handle_errors,
    NO_ERRORS,
    DEFECTIVE_MSG_ERROR,
    TIMEOUT_ERROR,
    UNPACK_ERROR,
    INCOMPLETE_ERROR,
    DIVIDE_MSG_ERROR,
    UPLOAD_ERROR,
    ID_CLASH_ERROR,
    SERVER_ERROR,
)

""" 
########################### PARÁMETROS DE CONFIGURACIÓN ###########################
Los parámetros a continuación pueden modificarse según se desee pero, en caso de 
modificar el puerto original (45000), las versiones de firmware de los clientes
deberán ser actualizadas también.
"""
puerto = 45000  # Puerto de escucha a los clientes
max_data_size = 115  # Nro de bytes maximos por mensaje
max_print_delay = 5  # Intervalo entre mensajes (intervalo de mensajes, no de tiempo)
max_unpack_errors = 5  # Nro de intentos de salvar los errores por unpack
max_timeout_errors = 6  # Nro de intentos de salvar errores de timeout

# # Crear la carpeta de logs si no existe
# log_dir = os.path.join(os.getcwd(), "src", "logs")
# print(log_dir)
# if not os.path.exists(log_dir):
#     os.makedirs(log_dir)

# # Configurar el handler de rotación de archivos basado en tiempo
# log_handler = TimedRotatingFileHandler(
#     # "logger-{:%Y-%m-%d}.log".format(datetime.datetime.now()),  # Nombre base del archivo
#     # "logger_socket.log",
#     # filename=log_dir,
#     filename=os.path.join(log_dir, "socket_logger.log"),
#     when="midnight",  # Rotación cada medianoche
#     interval=1,  # Cada 1 unidad de "when" (en este caso, día)
#     # backupCount=7,  # Mantener los últimos 7 archivos de logs
#     encoding="utf-8",
# )


# # Formato del log
# formatter = logging.Formatter(
#     "%(levelname)s: %(asctime)s | %(message)s", datefmt="%Y-%m-%dT%H:%M:%S"
# )

# log_handler.setFormatter(formatter)

# # Handler para imprimir en la terminal
# console_handler = logging.StreamHandler()
# console_handler.setLevel(logging.INFO)
# console_handler.setFormatter(formatter)

# # Configurar el logger
# logger = logging.getLogger()
# logger.setLevel(logging.DEBUG)
# logger.addHandler(log_handler)
# logger.addHandler(console_handler)
from sockets.logger import logger

# NO_ERRORS = 0
# DEFECTIVE_MSG_ERROR = 1
# TIMEOUT_ERROR = 2
# UNPACK_ERROR = 3
# INCOMPLETE_ERROR = 4
# DIVIDE_MSG_ERROR = 5
# UPLOAD_ERROR = 6
# ID_CLASH_ERROR = 7

SUCCESS_FIRST_MESSAGE = True
# ---------------- Bloque de manejo de diccionario de address: id  ------------
"""
El propósito de este diccionario es poder designar a cada address de conexión
un id correspondiente. 
Es decir, nosotros cuando se nos conecta un cliente solo tenemos su address de
manera consistente. Este diccionario permite que cuando se conecta un cliente, 
podemos designarle a su address una id. Esto sirve para el manejo de errores y 
para evitar clashes de id
La forma del diccionario sería algo como

{('172.20.0.1', 47952): '04 ', 
 ('172.20.0.1', 47540): '07 '}

Donde la key es address y el value es el id

La vida del diccionario es:
Se inicia el server: dict vacio
Se conecta un cliente con éxito: se agrega {address: id}
Se desconecta un cliente: se elimina {address: id}

Las funciones de acá abajo son para manejar este diccionario
NUNCA OLVIDARSE DEL LOCK

Muchas de las funciones toman tando id como address
pero no todas la usan. Eso se debe a que estoy haciendo cualquier cosa
"""
address_id_dict = {}
lock_dict = threading.Lock()


def idInUse(id_candidate, address):
    """
    Verifica que la id esta en uso
    Se llama cuando se conecta un cliente
    """
    # logging.debug(f"{address} (idInUse) el diccionario es {address_id_dict}")
    with lock_dict:
        # esto me dice si la id_candidato esta en las claves del dict
        # Retorna False si esta dispoinible y True si no
        used_id_lists = address_id_dict.values()
        # logging.debug(f"Lista de ids usadas {used_id_lists}")
        return id_candidate in used_id_lists


def setIdIp(id_candidate, address):
    """
    Setea la entry address id
    Se llama cuando se conecta un cliente y esta id no esta en uso
    """
    with lock_dict:
        address_id_dict[address] = id_candidate


def removeIdIpEntry(id, address):
    """
    Saca la entry según la address
    Se llama cuando se desconecta un cliente
    """
    with lock_dict:
        if address in address_id_dict:
            del address_id_dict[address]


def getId(address):
    """
    Obitene la id
    Es usando dentro del while infinito
    """
    with lock_dict:
        # logging.debug(f"{address} (getId) el diccionario es {address_id_dict}")
        try:
            return address_id_dict[address]
        except:
            return None


def rescueId(msg, address):
    """
    Intenta obtener la id de un mensaje defectuoso

    SIN IMPLEMENTAR
    """
    ...


def uploadData(data, address):
    """
    Sube los datos a la db.
    Esta función sirve principalmente para manejo de errores
    """
    # Desempaquetar la tupla y asignar los valores a las variables correspondientes
    (
        fecha_recibido,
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
    ) = data

    tiempo_bueno_ajustado = (
        aplicar_ambos_ajustes_tiempo_bueno(
            x_canal_bueno=float(tiempo_bueno),
            temperatura=float(temp_interna),
            molino=id,
        )
        # y comentamos este tambien
        # * -1
        #  queremos que el campo en tb sea positivo
    )
    tiempo_tormenta_ajustado = (
        aplicar_ambos_ajustes_tormenta(
            x_canal_tormenta=float(tiempo_tormenta),
            temperatura=float(temp_interna),
            molino=id,
        )
        # comentamos este -1
        # * -1
        # idem.
    )
    try:
        excepcion = uploadMedicion(
            fecha_recibido,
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
            tiempo_tormenta_ajustado,
            tiempo_bueno_ajustado,
        )
        if excepcion is not None:
            logging.error(f"{address} Error manejado al subir medición: {excepcion}")
            return UPLOAD_ERROR

        # logging.debug(f"{address} Sin errores al subir data")
        return NO_ERRORS
    except:
        # error grave
        logging.exception(f"{address} Error al subir medición: {data}")


def processNormalData(data, address):
    """
    viaje comentar que es cada dato

    """
    current_date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    data.insert(0, current_date)
    # Convertir la lista de datos a una tupla
    data_tuple = tuple(data)

    try:
        uploadData(data=data_tuple, address=address)
    except Exception as e:
        logging.warning(f"{address} Error al subir la data {data} {e}")

    # return


def uploadControlData(data, address):
    """ """
    try:
        (
            fecha_recibido,
            id,
            id_hex,
            fecha_arranque,
            fecha_error,
            porcentaje_fat,
            porcentaje_lfs,
            datos_pendientes,
        ) = data

        update_hora_arranque(
            molino_id=id,
            hora_nueva=fecha_arranque,
        )
    except Exception as e:
        logging.warning(f"{address} | {id} | Error al subir data control {e}")


def processControlData(data, address):
    """
    Funcion encargada de procesar los mensajes de control

    data[0] = " c "
    data[1] = id
    data[2] = id_hex
    data[3] = fecha_arranque
    data[4] = fecha_error
    data[5] = porcentaje_fat
    data[6] = porcentaje_lfs # no se ta usando
    data[7] = datos_pendientes
    """
    # logging.debug(f"{address} | IGNORADO | Control: {data}")
    current_date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    data.insert(0, current_date)
    # Convertir la lista de datos a una tupla
    data_tuple = tuple(data)

    uploadControlData(data=data_tuple, address=address)


def classifyMsg(msg, address, print_counter):
    """
    Metodo (?) encargado de procesar los mensajes que llegan,
    Primer debe distinguir si es mensaje de control o de datos


    El retorno idealmente deberian ser mensajes de error nomas.
    Lo que es la subida de datos existe dentro de la funcion

    """

    # Primero le hacemos unpack al mensaje
    msg_size = len(msg)
    format = str(msg_size) + "s"
    try:
        # unpack se encarga de "transformar" el dato a string
        unpacked_msg = struct.unpack(format, msg)
    except Exception as e:
        # Caso de error en procesarlo
        logging.warning(f"{address} Error en desempaquetar un mensaje {msg}, {e}")
        return UNPACK_ERROR

    # Probamos dividir el mensaje, si esto falla, determinamos que es ruido
    try:
        data_sin_procesar = msg.decode("utf-8").split("|")

    except Exception as e:
        # este error debería ocurrir cuando el cliente manda cualquier cosa
        logging.warning(f"Error al dividir el mensaje: {msg}, {e}")
        return DIVIDE_MSG_ERROR

    # Ahora si nos fijamos si es control o datos
    if data_sin_procesar[0].strip() == "c":
        logging.info(f"{address} | Control | RECV [{msg_size}]: {str(unpacked_msg[0])}")
        processControlData(data_sin_procesar, address)
        return NO_ERRORS, data_sin_procesar[1]  # cambiar a "control algo asi no se"

    # Caso: NO es control PERO esta incompleto
    elif len(data_sin_procesar) != 10:  # TODO: pasar el 10 a una constante
        logging.warning(
            f"{address} | Incompleto | RECV [{msg_size}]: {str(unpacked_msg[0])}"
        )
        return INCOMPLETE_ERROR

    # Caso es datos y esta completo
    else:
        if print_counter <= 0:
            # este es el mensaje "lento"
            logging.info(
                f"{address} | Normal | RECV [{msg_size}]: {str(unpacked_msg[0])}"
            )
        else:
            # este se imprime "rapido"
            logging.debug(
                f"{address} | Normal | RECV [{msg_size}]: {str(unpacked_msg[0])}"
            )
        # el auto format me asesinó lo de arriba, se ve horrible
        processNormalData(data_sin_procesar, address)
        return NO_ERRORS, data_sin_procesar[0]


def robutsProccessMsg(msg, address, print_counter):
    """
    Procesar los mensajes de manera mas robusta
    Retorna la tupla (codigo de error, datos)

    A dfierencia del processMsg anterior este devuelve un código de error
    en cada situación de error. Este código de error después es usado por el
    error_handler para marcar la tabla de control con el error correspondiente.

    Ademas se retorna la tupla de datos para que el upload ocurra afuera.
    Esto es por el manejo de primer mensaje. Ya que antes de subir datos hay
    que chequear que no haya un clash de ids.

    """

    # ----------- Bloque ver largo --------------
    # Los errores de este estilo ocurren cuando un campo del mensaje es 0.0
    # Lo cual (por lo observado) significa que esta midiendo mal
    # Tambien pasa cuando llega cualquier cosa
    msg_size = len(msg)
    if msg_size < 115:  # este if capaz hay que achurarlo
        ...
        # logging.warning(f"{address} | Defectuoso | RECV [{msg_size}]: {msg}")
        # return DEFECTIVE_MSG_ERROR, None

    # ------------ Bloque desempaquetar ---------------
    # que haya error acá es muy raro (nunca me pasó), por lo que es un por
    # las dudas muy fuerte
    format = str(msg_size) + "s"
    try:
        # unpack se encarga de "transformar" el dato a string
        unpacked_msg = struct.unpack(format, msg)
    except Exception as e:
        # Caso de error en procesarlo
        logging.warning(f"{address} Error en desempaquetar un mensaje {msg}, {e}")
        return UNPACK_ERROR, None

    # --------------Bloque separar ------------------
    # Esto convierte el mensaje separado por | a una lista de datos
    # que luego se convierte en tupla mas adelante
    # Se chequea si es que fata un dato en la lista (se esperan 10 datos)
    try:
        data = msg.decode("utf-8").split("|")

        # nos fijamos si es un mensaje de control
        # if data[0].strip() == "c":
        #     logging.info(
        #         f"{address} | Control | RECV [{msg_size}]: {str(unpacked_msg[0])}"
        #     )
        #     proccessControlData(data, address)

        # data es la tupla de datos
        # si todo esta bien deberían ser 10 datos
        # este tipo de msg se considera incompleto
        if len(data) != 10:
            logging.warning(
                f"{address} | Incompleto | RECV [{msg_size}]: {str(unpacked_msg[0])}"
            )
            # logging.warning(f"{address} control? : {data[0]}, {data[1]}, {data[2]}")

            return INCOMPLETE_ERROR, None

    except Exception as e:
        # este error debería ocurrir cuando el cliente manda cualquier cosa
        logging.warning(f"Error al dividir el mensaje: {msg}, {e}")
        return DIVIDE_MSG_ERROR, None

    # ------------- Bloque de "prints" ---------------
    # este if se podría ver de hacer con bash scripting
    # esto es medio una atada con alambres pero justificable
    # if else para que los mensajes se impriman "lento"
    if print_counter <= 0:
        # este es el mensaje "lento"
        logging.info(f"{address} | Normal | RECV [{msg_size}]: {str(unpacked_msg[0])}")
    else:
        # este se imprime "rapido"
        logging.debug(f"{address} | Normal | RECV [{msg_size}]: {str(unpacked_msg[0])}")

    # anexar fecha actual al inicio de la lista
    # mysql sabe procesar la fecha en ese formato
    current_date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    data.insert(0, current_date)
    # Convertir la lista de datos a una tupla
    data_tuple = tuple(data)

    # Los datos se suben por fuera para dividir caso de primer mensaje y
    # el while infinito
    # Si todo sale bienm devolvemos que no hubo errores y la tupla de datos
    return NO_ERRORS, data_tuple


def handleFirstMsg(conn, address):
    """
    toma una conexión y un address
    Funcion encargada de manejar el primer mensaje
    La lógica es así

    1. Procesa el mensaje
        - Si hay cualquier tipo de error, restamos al contador de rrores
            - si el contador de errores llega a 0, devolvemos not SUCCESS
        - Si el mensaje se procesa bien pasa a 2.
    2. Vemos si no hay clash de id
        - Si hay clash de id, devolvmeos not SUCCESS
        - Si no hay clash, vamos a 3.
    3. Intentamos subir el mensaje
        - Si hay un error en la subida del mensaje
        (puede ser db caida, o error de los datos) devolvemos not SUCCESS
        - Si no hay error finalmente subimos la data y vamos al loop infinito

    """
    errors_counter = 5
    timeout_counter = 0

    # Bucle que se itera hasta que haya mensaje exitoso o haya demasiados fallos
    while errors_counter > 0:

        # Probamos recibir el primer mensaje
        try:
            first_msg = conn.recv(max_data_size)
            if not first_msg:
                logger.info(f"{address} Conexión cerrada desde cliente (0 recibido)")
                break

            logger.debug(f"{address} Procesando primer mensaje...")
            # error, data_tuple = robutsProccessMsg(
            #     msg=first_msg, address=address, print_counter=0
            # )
            error, data_id = classifyMsg(
                msg=first_msg, address=address, print_counter=0
            )

        # except de timeouts
        except TimeoutError as to:  # no se que es el to
            ######### checkear si el cliente sigue vivo
            # contamos un strike
            timeout_counter += 1
            logger.info(
                f"{address} Timeout agotado en primer msg. Quedan {max_timeout_errors - timeout_counter} intentos"
            )
            # si se excedió la cantidad de timeouts lo desconectamos
            if timeout_counter >= max_timeout_errors:
                logger.warning(f"{address} Demasiados errores de timeout")
                # Levantamos error de timeout anónimo
                handle_errors(molino_id=None, error_type=TIMEOUT_ERROR, msg=None)
                return not SUCCESS_FIRST_MESSAGE
            # sino se excede volvemos a probar si sigue vivo
            continue

        # Este except maneja errores relacionados a sockets y conexiones
        except Exception as e:
            logger.warning(f"{address} Error al procesar el primer mensaje {e}")
            errors_counter -= 1
            continue

        # Caso que no hay error (Vemos si hay errores en id y en upload)
        if error == NO_ERRORS:
            # Primer chequear si la id ya esta siendo usada
            msg_id = data_id
            # logger.debug(f"la id es {msg_id}")
            # caso que la id este en uso
            if idInUse(id_candidate=msg_id, address=address):
                # si el id esta en uso, entonces lo reportamos y
                # devolvemos que no hubo exito
                # logger.critical(f"{address} IMPORTANTE Clash de ids con id: {msg_id}")
                logger.critical(
                    f"----{address} CLASH DE ids. TIENE ID YA USADA {msg_id}-------"
                )
                handle_errors(
                    molino_id=msg_id, error_type=ID_CLASH_ERROR, msg=first_msg
                )
                return not SUCCESS_FIRST_MESSAGE

            # Ahora subimos la data (viendo si hay error)
            # logger.debug(f"Subiendo data ... ")
            # error_upload = uploadData(data=data_tuple, address=address)
            # if error_upload == UPLOAD_ERROR:
            #     # Si hay error acá, volvemos a probar con otro mensaje
            #     logger.warning(f"{address} Error al intetar subir primer dato")
            #     handle_errors(
            #         molino_id=data_tuple[1], error_type=error_upload, msg=first_msg
            #     )
            #     errors_counter -= 1
            #     continue

            else:
                # Si o hubo error en subir ni en clash de id, entonces
                # agregamos el bicho a al tabla y retornamos éxito
                setIdIp(id_candidate=msg_id, address=address)
                logger.debug(f"{address} Primer mensaje procesado con exito!")
                return SUCCESS_FIRST_MESSAGE

        # Caso con errores (dentro del Proccess mensaje)
        else:
            id = rescueId(msg=first_msg, address=address)
            handle_errors(molino_id=id, error_type=error, msg=first_msg)
            errors_counter -= 1
            continue

    # Caso fuera del loop (hubo mas de 5 errores iniciales) devolvemos
    # que no hubo exito
    return not SUCCESS_FIRST_MESSAGE


"""
pseudo codigo para pensar la idea

verificar_primer_mensaje() # vemos si no hay clash de id ?




"""


def handleClient(conn, address):
    """
    manejo con el cliente
    Funcion encargada de manejar la recepción de datos con el cliente

    Recibe:
    conn    (socket)       : socket del cliente
    address ((ip, puerto)) : ip y puerto del cliente

    """
    # Timeout en segundos para considerar un microcorte
    conn.settimeout(5)

    # contador de errores de timeouts
    timeout_err = 0
    # Contador de errores generales
    error_counter = 0
    max_errors_permitted = 5

    # contador de prints # inicialziar en 1 para que el primer mensaje se muestre
    # nunca inicializar en 0 o menos !!!!!!!
    print_counter = 1
    # este print counter se va restando en 1 en cada vuelta del while
    # asi se imprime cada 5 mensjaes
    # queria hacerlo una variable global pero el tema de hilos se ve que
    # no anda como uno esperaria

    first_msg_success = handleFirstMsg(conn, address)
    # Si hubo un error, el id seria None. No deberia suceder eso
    this_id = getId(address=address)

    # Este if es como medio "redudante" pero es el tipico chequeo por las dudas
    if first_msg_success and this_id is not None:
        try:
            # intentamos inicializar la columna de control
            # y marcamos la hora de arranque
            initControlRow(molino_id=this_id)
            # update_hora_arranque(
            #     molino_id=this_id,
            #     hora_nueva=datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            # )

        except Exception as e:
            logger.exception(f"{address} Error al inicializar control row: {e}")

    """
    El manejo de expceciones dentro de la lógica del bucle while funciona 
    como 
    Cualquier excepcion que lanze error, realiza un break lo cual rompe 
    el bucle y da lugar al cierre de con la conexión del cliente,

    mientras no haya errores, el while se repite en
    recibir --> procesar --> subir
    """
    while True:
        if not first_msg_success:
            break

        try:  # prueba ejecutar normal, sino salta en error desconocido critico
            try:  #  bloque que todo anda bien
                # recibe el mensaje
                msg = conn.recv(max_data_size)

                # si recibe bien el mensaje, reseteo los "Strikes"
                timeout_err = 0

                # cuando el cliente cierra la conexion se mandan 0
                if not msg:
                    logger.info(
                        f"{address} Conexión cerrada desde cliente (0 recibido)"
                    )
                    break

                # ** procesamiento desempaquetado del mensaje **

                # err_data, data_tuple = robutsProccessMsg(
                #     msg, address, print_counter=print_counter
                # )
                # # resetamos el contador de prints si llega a 0 o hubo un error
                if print_counter == 0:
                    print_counter = max_print_delay

                # # Si no hubo errores, subimos los datos
                # if err_data == NO_ERRORS:
                #     # Pero antes chequeamos si hay un error de upload
                #     upload_err = uploadData(data=data_tuple, address=address)
                #     if upload_err == UPLOAD_ERROR:
                #         handle_errors(molino_id=this_id, error_type=upload_err, msg=msg)
                #     else:
                #         error_counter = 0
                # else:
                #     logger.debug(f"{address} Yendo al error handler con {err_data}")
                #     handle_errors(molino_id=this_id, error_type=err_data, msg=msg)
                print_counter -= 1
                classifyMsg(msg=msg, address=address, print_counter=print_counter)

            # Excepcion de Timeout (el cliente no se desconectó pero no manda data)
            except TimeoutError as to:  # no se que es el to
                ######### checkear si el cliente sigue vivo
                # contamos un strike
                timeout_err += 1
                logger.info(
                    f"{address}, {this_id} Timeout agotado. Quedan {max_timeout_errors - timeout_err} intentos"
                )

                # IMPORTANTE este sleep creo que rompe todo che
                # cuando el server duerme (por un timeout en este caso) y
                # el cliente se despierta para enviar datos mientras el
                # servidor sigue durmiendo,
                # los datos se bufferean y se escriben todos juntos (por eso los RECV [1024])
                # time.sleep(5)

                # si se excedió la cantidad de timeouts lo desconectamos
                if timeout_err >= max_timeout_errors:
                    logger.warning(
                        f"{address}, {this_id} Demasiados errores de timeout"
                    )
                    handle_errors(molino_id=this_id, error_type=TIMEOUT_ERROR, msg=msg)
                    break

                # sino se excede volvemos a probar si sigue vivo
                continue

            # Excepciones de error de conexión o de Conexión mal cerrada
            except (BrokenPipeError, ConnectionResetError) as e:
                logger.critical(
                    f"{address} cliente desconectado sin cerrar socket correctamente, {e}"
                )
                handle_errors(molino_id=this_id, error_type=SERVER_ERROR, msg=None)
                break

        except Exception as e:
            logger.exception(f"{address} Error desconocido {e}")
            handle_errors(molino_id=this_id, error_type=SERVER_ERROR, msg=None)

            break

    # fuera del while
    # Cerramos la conexión con el cliente. Sacamos su entry en el dict
    # y actualizamos su hora de arranque a null
    logger.warning(f"{address}, {this_id} Finalizando conexión con el cliente")
    removeIdIpEntry(this_id, address)
    update_hora_arranque(molino_id=this_id, hora_nueva=None)
    conn.close()


def startServer():
    """
    Iniciar servidor

    Inicializa el socket del servidor
    Devuelve:
    s (socket) : Socket
    """
    logger.info(f"Iniciando servidor")

    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    port = puerto
    destino = (str(s.getsockname()[0]), port)
    s.bind(destino)
    s.listen()

    return s


def socket_main():
    """
    main

    Ejecuta en orden las funciones requeridas por el sistema

    """

    # Inicializacion del server y corta si hay un error (posibilidad catastrofica)
    try:
        s = startServer()
    except Exception as e:
        logger.critical("Ocurrió un problema al iniciar el servidor:", str(e))
        exit(1)

    # Bloque de aceptar conexiones
    while True:
        # acepto los clientes y para cada uno creo un hilo diferente
        conn, address = s.accept()
        # process = multiprocessing.Process(target=handleClient, args=(conn, address))
        thread = threading.Thread(target=handleClient, args=(conn, address))
        try:
            logger.info(f"Iniciando conexión con {address}")
            # process.start()
            thread.start()
        except Exception as e:  # caso que no se pudo iniciar la conexión
            logger.critical(f"No se pudo iniciar la conexión con {address}, {e}")


if __name__ == "__main__":
    socket_main()
