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

# no se usa
data_lock = threading.Lock()

# Crear la carpeta de logs si no existe
log_dir = os.path.join(os.getcwd(), "src", "logs")
print(log_dir)
if not os.path.exists(log_dir):
    os.makedirs(log_dir)

# Configurar el handler de rotación de archivos basado en tiempo
log_handler = TimedRotatingFileHandler(
    # "logger-{:%Y-%m-%d}.log".format(datetime.datetime.now()),  # Nombre base del archivo
    # "logger_socket.log",
    # filename=log_dir,
    filename=os.path.join(log_dir, "socket_logger.log"),
    when="midnight",  # Rotación cada medianoche
    interval=1,  # Cada 1 unidad de "when" (en este caso, día)
    # backupCount=7,  # Mantener los últimos 7 archivos de logs
    encoding="utf-8",
)


# Formato del log
formatter = logging.Formatter(
    "%(levelname)s: %(asctime)s | %(message)s", datefmt="%Y-%m-%dT%H:%M:%S"
)

log_handler.setFormatter(formatter)

# Handler para imprimir en la terminal
console_handler = logging.StreamHandler()
console_handler.setLevel(logging.INFO)
console_handler.setFormatter(formatter)

# Configurar el logger
logger = logging.getLogger()
logger.setLevel(logging.DEBUG)
logger.addHandler(log_handler)
logger.addHandler(console_handler)


def processMsg(msg, address, print_counter):
    """
    Procesa los datos que envía el cliente
    En caso de que los datos tengan errores lo notifica


    Recibe:
    msg (string) : mensaje del cliente
    address ((ip, port)) : identificacion del cliente (para debugear)
    print_counter (int)  : contador de prints para mantener el print lento

    Retorna:
    1 en caso de error
    0 en caso normal
        no se esta usando el mensaje de error
    """
    # procesamos el mensaje
    # esto es porque el mensaje viene en binario y necesitamos pasarlo a strign
    msg_size = str(len(msg))
    if msg_size != "115":
        logging.warning(f"Posible dato defectuoso: {msg}")
        return 1

    # el formato es "string de size"
    format = msg_size + "s"
    try:
        # unpack se encarga de "transformar" el dato a string
        unpacked_msg = struct.unpack(format, msg)
    except Exception as e:
        # Caso de error en procesarlo
        logging.warning(f"{address} Error en desempaquetar un mensaje {msg}, {e}")
        return 1

    # unpacked_msg es una tupla de un solo elemento
    if print_counter <= 0:
        logging.info(f"{address} | Normal | RECV [{msg_size}]: {str(unpacked_msg[0])}")
    else:
        logging.debug(f"{address} | Normal | RECV [{msg_size}]: {str(unpacked_msg[0])}")

    # Procesar el mensaje y separarlo (pasarlo de string a tupla)
    #   id |    id hex                | tiempo tormenta    |  tiempo bueno          | temp_interna     | canal_descarga        | rpm  | dato placa  | voltaje bateria      |    hora medida
    # b'03 | 001cffffffffffff4e454832 | 17.95             |    115.81               | 40.8             |    152.51             | 1007 | 0           | 13.40                | 2025-02-20 - 08:14:25'
    try:
        data = msg.decode("utf-8").split("|")
        # print(data)
    except Exception as e:
        # este error es raro que suceda
        logging.warning(f"Error al procesar el mensaje: {msg}, {e}")
        # Retorna 1 en caso de error (manejar en funcion que llama)
        return 1

    # anexar fecha actual al inicio de la lista
    # mysql sabe procesar la fecha en ese formato
    current_date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    data.insert(0, current_date)
    # Convertir la lista de datos a una tupla
    data_tuple = tuple(data)

    # Subir datos a la db
    uploadData(data_tuple, address)

    # todo exito!
    return 0


def uploadData(data, address):
    """
    Sube los datos a la db.
    Esta función sirve principalmente para manejo de errores
    """
    # Desempaquetar la tupla y asignar los valores a las variables correspondientes
    # fecha, id_hex, tiempo_tormenta, tiempo_bueno, temp_interna, canal_descarga, rpm, dato_placa, voltaje_bateria, hora_medida = data
    try:
        uploadMedicion(*data)
    except:
        # error grave
        logging.exception(f"{address} Error al subir medición: {data}")


def handleClient(conn, address):
    """
    manejo con el cliente
    Funciona encargada de manejar la recepción de datos con el cliente

    Recibe:
    conn    (socket)       : socket del cliente
    address ((ip, puerto)) : ip y puerto del cliente

    """
    # Timeout en segundos para considerar un microcorte
    conn.settimeout(5)

    # contador de errores de timeouts
    timeout_err = 0

    # contador de prints
    print_counter = 1

    """
    El manejo de expceciones dentro de la lógica del bucle while funciona 
    como 
    Cualquier excepcion que lanze error, realiza un break lo cual rompe 
    el bucle y da lugar al cierre de con la conexión del cliente,

    mientras no haya errores, el while se repite en
    recibir --> procesar --> subir
    """
    while True:
        try:  # prueba ejecutar normal, sino salta en error desconocido critico
            try:  #  bloque que todo anda bien
                # recibe el mensaje
                msg = conn.recv(max_data_size)

                # si recibe bien el mensaje, reseteo los "Strikes"
                timeout_err = 0

                # cuando el cliente cierra la conexion se mandan 0
                if not msg:
                    logging.info(
                        f"{address} Conexión cerrada desde cliente (0 recibido)"
                    )
                    break

                # ** procesamiento desempaquetado del mensaje **
                print_counter -= 1
                err_data = processMsg(msg, address, print_counter=print_counter)
                if print_counter == 0: print_counter = max_print_delay
                
                # el err_data no tiene uso todavia

            # Excepcion de Timeout (el cliente no se desconectó pero no manda data)
            except TimeoutError as to:  # no se que es el to
                ######### checkear si el cliente sigue vivo
                # contamos un strike
                timeout_err += 1
                logging.info(
                    f"{address} Timeout agotado. Quedan {max_timeout_errors - timeout_err} intentos"
                )

                # IMPORTANTE este sleep creo que rompe todo che
                # cuando el server duerme (por un timeout en este caso) y
                # el cliente se despierta para enviar datos mientras el
                # servidor sigue durmiendo,
                # los datos se bufferean y se escriben todos juntos (por eso los RECV [1024])
                # time.sleep(5)

                # si se excedió la cantidad de timeouts lo desconectamos
                if timeout_err >= max_timeout_errors:
                    logging.warning(f"{address} Demasiados errores de timeout")
                    break

                # sino se excede volvemos a probar si sigue vivo
                continue

            # Excepciones de error de conexión o de Conexión mal cerrada
            except (BrokenPipeError, ConnectionResetError) as e:
                logging.critical(
                    f"{address} cliente desconectado sin cerrar socket correctamente, {e}"
                )
                break

        except Exception as e:
            logging.exception(f"{address} Error desconocido {e}")
            break

    # fuera del while
    logging.warning(f"{address} Finalizando conexión con el cliente")
    conn.close()


def startServer():
    """
    Iniciar servidor

    Inicializa el socket del servidor
    Devuelve:
    s (socket) : Socket
    """
    logging.info(f"Iniciando servidor")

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
        logging.critical("Ocurrió un problema al iniciar el servidor:", str(e))
        exit(1)

    # Bloque de aceptar conexiones
    while True:
        # acepto los clientes y para cada uno creo un hilo diferente
        conn, address = s.accept()
        # process = multiprocessing.Process(target=handleClient, args=(conn, address))
        thread = threading.Thread(target=handleClient, args=(conn, address))
        try:
            logging.info(f"Iniciando conexión con {address}")
            # process.start()
            thread.start()
        except Exception as e:  # caso que no se pudo iniciar la conexión
            logging.critical(f"No se pudo iniciar la conexión con {address}, {e}")


if __name__ == "__main__":
    socket_main()
