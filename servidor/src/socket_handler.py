import threading
import logging
import socket
import datetime
import struct 

""" 
########################### PARÁMETROS DE CONFIGURACIÓN ###########################
Los parámetros a continuación pueden modificarse según se desee pero, en caso de 
modificar el puerto original (45000), las versiones de firmware de los clientes
deberán ser actualizadas también.
""" 
puerto = 45000                  # Puerto de escucha a los clientes
max_data_size = 1024            # Nro de bytes maximos por mensaje
print_delay = 10                # Intervalo (en segundos) de impresion por consola
max_unpack_errors = 5           # Nro de intentos de salvar los errores por unpack
max_timeout_errors = 5          # Nro de intentos de salvar errores de timeout


# logging.basicConfig()
logging.basicConfig(format='%(levelname)s: %(asctime)s %(message)s', level=logging.DEBUG, datefmt="%Y-%m-%d %H:%M:%S")

def processMsg(msg, address):
    """
    Procesa los datos que envía el cliente
    En caso de que los datos tengan errores lo notifica


    Recibe:
    msg (string) : mensaje del cliente
    address ((ip, port)) : identificacion del cliente (para debugear)

    Retorna:
    1 en caso de error
    0 en caso normal

    """
    # procesamos el mensaje
    # esto es porque el mensaje viene en binario y necesitamos pasarlo a strign
    msg_size = str(len(msg))
    # el formato es "string de size"
    format = msg_size+'s'
    try: 
        data = struct.unpack(format, msg)
    except Exception as e:
        logging.warning(f"{address} Error en procesar un mensaje {msg}")
        return 1
    
    # Si no hay error de proceso subo los datos a la db
    uploadData(data)
    return 0

def uploadData(data):
    """
    Procesa los datos y los sube a la db
    """
    return NotImplemented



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


    while True:
        try: # prueba ejecutar normal, sino salta en error desconocido critico
            try: # bloque que todo anda bien
                # recibe el mensaje
                msg = conn.recv(max_data_size)
                logging.debug(f"{address} {msg}")

                # ** procesamiento desempaquetado del mensaje **
                err_data = processMsg(msg, address)
                # el err_data no tiene uso todavia
                
                
                # # cuando el cliente cierra la conexion se mandan 0
                # # capaz hacerlo con excepciones
                # if not msg:
                #     logging.info(f"{address} conexión cerrada")
                    # MANEJO DE CIERRE
            except TimeoutError as to: # no se que es el to
                # checkear si el cliente sigue vivo
                ...
        except socket.error as e:
            logging.critical(f"{address} Error desconocido {e}")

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

def main():
    """
    main

    Ejecuta en orden las funciones requeridas por el sistema

    """

    # Inicializacion del server y corta si hay un error (posibilidad catastrofica)
    try:
        s = startServer()
    except Exception as e:
        logging.critical("Ocurrió un problema al iniciar el servidor:",str(e))
        exit(1)

    # Bloque de aceptar conexiones
    while True:
        # acepto los clientes
        conn, address = s.accept()
        logging.info(f"Iniciando conexión con {address}")

        try: 
            t = threading.Thread(target=handleClient, args=(conn, address))
            t.start()
        except:
            logging.warning(f"No se pudo iniciar la conexión con {address}")



if __name__ == "__main__":
    main()
