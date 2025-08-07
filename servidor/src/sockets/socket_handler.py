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


"""
pseudo codigo para pensar la idea



"""

from sockets.msg_process import msg_to_data, dicts_to_db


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

    # first_msg_success = handleFirstMsg(conn, address)
    # # Si hubo un error, el id seria None. No deberia suceder eso
    # this_id = getId(address=address)

    # # Este if es como medio "redudante" pero es el tipico chequeo por las dudas
    # if first_msg_success and this_id is not None:
    #     try:
    #         # intentamos inicializar la columna de control
    #         # y marcamos la hora de arranque
    #         initControlRow(molino_id=this_id)
    #         # update_hora_arranque(
    #         #     molino_id=this_id,
    #         #     hora_nueva=datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    #         # )

    #     except Exception as e:
    #         logger.exception(f"{address} Error al inicializar control row: {e}")

    """
    El manejo de expceciones dentro de la lógica del bucle while funciona 
    como 
    Cualquier excepcion que lanze error, realiza un break lo cual rompe 
    el bucle y da lugar al cierre de con la conexión del cliente,

    mientras no haya errores, el while se repite en
    recibir --> procesar --> subir
    """
    this_id = "ID NO SETEADA"
    while True:
        # if not first_msg_success:
        #     break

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
                # PROCESAR MENSAJE
                data_dict = msg_to_data.classify_msg(
                    msg=msg, address=address, print_counter=0
                )

                err = dicts_to_db.dicts_to_db(data_dict=data_dict)

                if err < 0:
                    logger.warning("Hubo algun error xd")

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
    # removeIdIpEntry(this_id, address)
    # update_hora_arranque(molino_id=this_id, hora_nueva=None)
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
