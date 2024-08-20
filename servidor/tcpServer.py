
from ctypes import sizeof
import socket
import struct
import os
import time
import datetime
import argparse
import multiprocessing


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


"""
getTimestamp: Devuelve la fecha y hora actual con precision de segundos
    Parámetros:
    addr(str): Opcional. Una dirección IP para ser incluida en el mensaje de timestamp 

    Devuelve: Datetime de la marca de tiempo actual (timestamp) con precisión de segundos.
"""
def getTimestamp(addr=None)->str:
    if not addr:
        return datetime.datetime.now().isoformat(timespec='seconds')
    else:
        return datetime.datetime.now().isoformat(timespec='seconds')+" | "+addr

"""
getLogger: Devuelve una instancia de logger de texto en un arbol de directorios segun la fecha de ejecucion
    Devuelve: Filehandler del logger. 
"""
def getLogger():
    now = datetime.datetime.now()
    year = now.strftime("%Y")
    month = now.strftime("%m")
    day = now.strftime("%d")

    log_dir = os.path.join('Logs',year, month, day)
    os.makedirs(log_dir, exist_ok=True)

    log_file_path = os.path.join(log_dir, "logServer.log")

    return open(log_file_path, "a")

"""
startServer: Rutina de inicialización del servidor. Levanta el socket TCP, el logger y el modo de funcionamiento configurado.
    Parámetros:
    args: Diccionario con los argumentos ingresados al programa

    Devuelve:
    s        (socket): Socket 
    modo        (int): Modo de operación. 1-> calibración, 0-> normal
    n_muestras  (int): Cantidad de muestras que se obtienen por iteración
    logger     (FILE): Handler del file para logging.
"""
def startServer(args:dict):
    print("\n\n########### Servidor TCP iniciado ############\n\n")
    logger = getLogger()
    logger.writelines('*'*44+'\n')
    logger.writelines(getTimestamp()+' | Logger iniciado\n')
    logger.writelines('*'*44+'\n')
    
    n_muestras = 0
    modo = 0

    if(args['c']) is not None:
        print('Modo calibración con número de muestras:', args['c'],'\n')
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
        logger.writelines(datetime.datetime.today().isoformat()+'| Iniciado modo calibración con '+args['c']+' muestras\n')
=======
        logger.writelines(datetime.datetime.today().isoformat()+'| Iniciado modo calibración con', args['c'],'muestras\n')
>>>>>>> bf6cb4c (Agregada estructura de directorios para Logging)
=======
        logger.writelines(datetime.datetime.today().isoformat()+'| Iniciado modo calibración con '+args['c']+' muestras\n')
>>>>>>> a2d7faa (Arreglados algunos bugs)
=======
        logger.writelines(datetime.datetime.today().isoformat()+' | Iniciado modo calibración con '+args['c']+' muestras\n')
>>>>>>> eeebb78 (Backup temporal II)
=======
        logger.writelines(getTimestamp()+' | Iniciado modo calibración con '+args['c']+' muestras\n')
>>>>>>> ceb2064 (Backup temporal III)
        n_muestras = int(args['c'])
        modo = 1
    else:
        print('Modo normal\n')
        logger.writelines(getTimestamp()+' | Iniciado modo normal\n')
    
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    host = socket.gethostname()
    port = puerto  
    destino = (str(s.getsockname()[0]), port)
    print("Escuchando en el puerto :", port, "\n")
    logger.writelines(getTimestamp()+' | Escuchando en el puerto '+str(port)+'\n')
    s.bind(destino)  
    s.listen()

    return s, modo, n_muestras, logger

<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
def acceptClient(s:socket.socket, modo:int):
    conn, address = s.accept()  
<<<<<<< HEAD
    print("Conexión desde: " + str(address))
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 6feeea1 (Actualizado tcpServer.py con los cambios recientes en main)
=======
    print("Nueva conexión desde: " + str(address))
>>>>>>> 99134b6 (Backup temporal)
    aceptar_datos = 0
    parar_datos = 1
    it = 1
    
<<<<<<< HEAD
=======

    it = 0

>>>>>>> bf6cb4c (Agregada estructura de directorios para Logging)
=======
>>>>>>> 6feeea1 (Actualizado tcpServer.py con los cambios recientes en main)
=======
# def acceptClient(s:socket.socket, modo:int):
def acceptClient(conn, address, modo:int, logger):
    # conn, address = s.accept()  
=======
# Handler del multiprocessing para la atencion de los clientes
=======
"""
acceptClient: Rutina de aceptación de nuevo cliente. Se ejecuta como un proceso paralelo.
    Parámetros:
    conn (socket.conn): Diccionario con los argumentos ingresados al programa
    address:     (str): Dirección IP del cliente
    modo         (int): Modo de operación. 1-> calibración, 0-> normal
    n_muestras   (int): Cantidad de muestras que se obtienen por iteración
    logger      (FILE): Handler del file para logging.
"""
>>>>>>> ec17ee7 (Eliminada carpeta cliente de rama server y agregado CHANGELOG.md)
def acceptClient(conn, address, modo:int, n_muestras, logger):
>>>>>>> 8371c75 (Backup temporal IV)
    print("Nueva conexión desde: " + str(address),"\n")
    logger.writelines(getTimestamp()+' | Nueva conexion desde '+str(address)+'\n')
    # Timeout en segundos para considerar un microcorte
    conn.settimeout(5)
    # Variables para el handshaking entre servidor y cliente en comunicacion asincrona (modo calibracion)
    aceptar_datos = 0
    parar_datos = 1
    
    it = 1
    cnt_print = 0
    unpack_err = 0
    time_err = 0

<<<<<<< HEAD
>>>>>>> eeebb78 (Backup temporal II)
=======
    # Cada proceso atiende a un cliente de manera indefinida hasta que se desconecte u ocurra una excepcion
>>>>>>> 8371c75 (Backup temporal IV)
    while True:
        try:
            try:
                #TODO: Experimentar con distintos tamaños de max_data_size para ver que pasa cuando se desconecta momentaneamente el cliente
                aux = conn.recv(max_data_size)
                time_err = 0
            except TimeoutError as to:
                time_err = time_err + 1
                print(getTimestamp(str(address)),'| Timeout agotado. Quedan',max_timeout_errors-time_err,'intentos restantes...')
                logger.writelines(getTimestamp(str(address))+' | Timeout agotado...\n')
                time.sleep(5)
                
                if time_err > max_timeout_errors:
                    print(getTimestamp(str(address)),'| Demasiados errores de timeout...')
                    logger.writelines(getTimestamp(str(address))+' | Demasiados errores de timeout...\n')
                    break
                aux = struct.pack("=i",aceptar_datos)
                conn.send(aux)
                continue
            
            tamanio = str(len(aux))
            formato = tamanio+'s'

<<<<<<< HEAD
            try:
<<<<<<< HEAD
                data = struct.unpack('8f',aux)
<<<<<<< HEAD
<<<<<<< HEAD
            except Exception as e:
                print(str(e))
=======
            except Exception as s:
                print(str(s))
>>>>>>> a2d7faa (Arreglados algunos bugs)
=======
            except Exception as e:
                print(str(e))
>>>>>>> 6feeea1 (Actualizado tcpServer.py con los cambios recientes en main)
=======
            
=======
            try:  
>>>>>>> 8371c75 (Backup temporal IV)
                data = struct.unpack(formato,aux)
                
                if not cnt_print or cnt_print == print_delay:
                    print(getTimestamp(str(address)),"| RECV ["+tamanio+"]:",str(data[0]))#.split('|')[-3])
                
                cnt_print = cnt_print + 1
                if cnt_print == print_delay: cnt_print=0
                
            except Exception as e:
<<<<<<< HEAD
                print("Exception en unpack:",str(e))
<<<<<<< HEAD
                exit(1)
>>>>>>> 99134b6 (Backup temporal)
                time.sleep(1)
                continue
=======
=======
                print(getTimestamp(str(address)),"Exception en unpack:",str(e))
>>>>>>> ef9e485 (Agregado manejo de errores por desconexión temporal y funciones para mejorar la impresión de los datos)
                unpack_err = unpack_err +1
                if unpack_err == max_unpack_errors:
                    print(getTimestamp(str(address)),"Demasiados errores en unpack. Verificar!")
                    logger.writelines(getTimestamp(str(address))+' | Demasiados errores en unpack. Verificar!\n')
                    break
                else:
                    continue
>>>>>>> eeebb78 (Backup temporal II)
                        
            if modo:
                if it == n_muestras:           
                    aux = struct.pack("=i",parar_datos)
                    conn.send(aux)
                    logger.writelines(getTimestamp(str(address))+' | Calibración pausada!\n')
                    input("Apriete una tecla para continuar")
                    it = 0
                    aux = struct.pack("=i",aceptar_datos)
                    conn.send(aux)
                else:
<<<<<<< HEAD
<<<<<<< HEAD
                    print("Restan", n_muestras-it, "muestras:", data)
                    logger.writelines(getTimestamp(str(address))+' | Calibración | RECV ['+tamanio+']: '+str(data)+'\n')
                    aux = struct.pack("=i",aceptar_datos)
                    conn.send(aux)
            else:
                
                logger.writelines(getTimestamp(str(address))+' | Normal | RECV ['+tamanio+']: '+str(data)+'\n')
                aux = struct.pack("=i",aceptar_datos)
                conn.send(aux)
=======
                    print("Restan", it, "muestras:", data)
=======
                    print("Restan", n_muestras-it, "muestras:", data)
>>>>>>> 6feeea1 (Actualizado tcpServer.py con los cambios recientes en main)
                    logger.writelines(datetime.datetime.today().isoformat()+'| Calibración: '+str(data)+'\n')
                    aux = struct.pack("=i",aceptar_datos)
                    conn.send(aux)
            else:
                print("Recibido:",data)
<<<<<<< HEAD
                logger.writelines(datetime.datetime.today().isoformat()+'| Normal:',data,'\n')
>>>>>>> bf6cb4c (Agregada estructura de directorios para Logging)
=======
                logger.writelines(datetime.datetime.today().isoformat()+'| Normal: '+str(data)+'\n')
<<<<<<< HEAD
>>>>>>> a2d7faa (Arreglados algunos bugs)
=======
                aux = struct.pack("=i",aceptar_datos)
                conn.send(aux)
>>>>>>> 6feeea1 (Actualizado tcpServer.py con los cambios recientes en main)

            it = it +1
        except Exception as e:
            print(getTimestamp(str(address)),"| Excepcion en try principal:",str(e))
            logger.writelines(getTimestamp(str(address))+' | Excepcion en try principal: '+str(e)+'\n')
            break
    
    print(getTimestamp(str(address)),"| Abortando conexion con cliente...")
    logger.writelines(getTimestamp()+' | Abortando conexion con cliente '+str(address)+'\n')
    conn.close() 
    logger.close()

def main():
    parser = argparse.ArgumentParser(prog="tcpServer")
    parser.add_argument("-c", metavar='n_muestras', help="Modo calibración. Se obtienen [n_muestras] lecturas del sensor de campo y \
                        se pausa a la espera de un input de teclado para una nueva adquisicion. Se aborta el proceso ingresando la letra 'q'.\
                        Ejemplo para una sesion de 10 muestras: $ python3 tcpServer.py -c 10")
    args = vars(parser.parse_args())
    try:
        s, modo, n_muestras, logger = startServer(args)
    except Exception as e:
        print("Ocurrió un problema al iniciar el servidor:",str(e))
        exit(1)
    
    while True:
        conn, address = s.accept()  
        process = multiprocessing.Process(target=acceptClient, args=(conn,address, modo, n_muestras, logger))
        try:
            process.start()
            print("Inicia nuevo proceso...\n")
            logger.writelines(getTimestamp(str(address))+' | Inicia nuevo proceso...\n')
        except Exception as e:
            print("Error en la conexión con el cliente",str(address)+":", str(e))
            logger.writelines(getTimestamp(str(address))+' | Error al aceptar el cliente'+ str(address)+':'+str(e)+'\n')
            


if __name__ == "__main__":
    main()
