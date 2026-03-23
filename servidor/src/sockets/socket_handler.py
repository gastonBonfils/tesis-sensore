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

from sockets.msg_process.constants import (
    RUIDO,
    NORMAL,
    CONTROL,
    ERROR_CONTROL,
    ERROR_NORMAL,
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
max_timeout_errors = 6
from sockets.logger import logger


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


from sockets.msg_process import msg_to_data, dicts_to_db


def handle_first_msg(conn, address):
    """
    Maneja el primer mensaje
    Es similar a como se maneja en el main pero con chequeos intermedios
    """
    err_final = -1
    # Le damos 5 intentos de error
    errors_counter = 5
    timeout_counter = 0

    # Entramos en bucle para procesar el mensaje, vamos a salir si hay extio
    # o hay muchos errores
    while errors_counter > 0:

        try:
            #  recibimos el mensaje y lo procesamos
            first_msg = conn.recv(max_data_size)
            data_dict = msg_to_data.classify_msg(
                msg=first_msg, address=address, print_counter=0
            )

            # agregamos el chequeo si la id esta en uso
            id_candidato = data_dict["id"]
            if idInUse(id_candidate=id_candidato, address=address):
                logger.warning(
                    f"{address} ID EN USO {id_candidato} - CORTANDO CONEXION"
                )
                err_final = -1
                break
            # si id_candidato es None va a fallar en err, ya que se asume
            # que es un tipo de error

            # iniciamos fila control
            if id_candidato is not None:
                initControlRow(molino_id=id_candidato)

            # err siempre que data_dict devuelva ruido o error es negativo
            # si falla dicts_to_db tmb es negativo
            err = dicts_to_db.dicts_to_db(data_dict=data_dict)

            if err < 0:
                logger.warning(f"Hubo algun error. Quedan {errors_counter} intentos")
                errors_counter -= 1
            else:  # CASO EXITO
                logger.debug("Primer mensaje procesado con éxtio!")
                err_final = 0
                setIdIp(id_candidate=id_candidato, address=address)
                # iniciamos fila control
                # if id_candidato is not None:
                #     initControlRow(molino_id=id_candidato)
                break

        except TimeoutError:  # except para timeouts
            timeout_counter += 1
            logging.info(
                f"{address} Timeout agotado en primer msg. Quedan {max_timeout_errors - timeout_counter} intentos"
            )
            # si se excedió la cantidad de timeouts lo desconectamos
            if timeout_counter >= max_timeout_errors:
                logging.warning(f"{address} Demasiados errores de timeout")
                err_final = -1
                break
            # sino se excede volvemos a probar si sigue vivo
            continue

        except Exception as e:  # except para problemas graves
            logging.exception(f"{address} Error al procesar el primer mensaje {e}")
            errors_counter -= 1
            continue

    return err_final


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

    first_msg_success = handle_first_msg(conn, address)

    # if first_msg_success < 0:
    # conn.close()

    # # Si hubo un error, el id seria None. No deberia suceder eso
    this_id = getId(address=address)

    # # Este if es como medio "redudante" pero es el tipico chequeo por las dudas
    # if first_msg_success and this_id is not None:
    #     try:
    #         # intentamos inicializar la columna de control
    #         initControlRow(molino_id=this_id)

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

    while True:
        if first_msg_success < 0:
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
                # PROCESAR MENSAJE
                data_dict = msg_to_data.classify_msg(
                    msg=msg, address=address, print_counter=print_counter
                )
                print_counter -= 1

                err = dicts_to_db.dicts_to_db(data_dict=data_dict)

                if err < 0:
                    logger.warning("Hubo algun error. No se va a subir el mensaje")
                    print_counter = 1

                if print_counter < 0:
                    print_counter = 5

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
                    # handle_errors(molino_id=this_id, error_type=TIMEOUT_ERROR, msg=msg)
                    break

                # sino se excede volvemos a probar si sigue vivo
                continue

            # Excepciones de error de conexión o de Conexión mal cerrada
            except (BrokenPipeError, ConnectionResetError) as e:
                logger.critical(
                    f"{address} cliente desconectado sin cerrar socket correctamente, {e}"
                )
                # handle_errors(molino_id=this_id, error_type=SERVER_ERROR, msg=None)
                break

        except Exception as e:
            logger.exception(f"{address} Error desconocido {e}")
            # handle_errors(molino_id=this_id, error_type=SERVER_ERROR, msg=None)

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
