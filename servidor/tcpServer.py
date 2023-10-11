
from ctypes import sizeof
import socket
import struct
import sys
import os
import time
import datetime
import argparse

def getLogger():
    now = datetime.datetime.now()
    year = now.strftime("%Y")
    month = now.strftime("%m")
    day = now.strftime("%d")

    log_dir = os.path.join('Logs',year, month, day)
    os.makedirs(log_dir, exist_ok=True)

    log_file_path = os.path.join(log_dir, "logServer.log")

    return open(log_file_path, "a")

def startServer(args:dict):
    print("\n\n########### Servidor TCP iniciado ############\n\n")
    # Inicializamos el logging
    logger = getLogger()
    logger.writelines('*'*44+'\n')
    logger.writelines(datetime.datetime.today().isoformat()+'| Logger iniciado\n')
    logger.writelines('*'*44+'\n')
    
    n_muestras = 0
    modo = 0

    if(args['c']) is not None:
        print('Modo calibración con número de muestras:', args['c'],'\n')
<<<<<<< HEAD
<<<<<<< HEAD
        logger.writelines(datetime.datetime.today().isoformat()+'| Iniciado modo calibración con '+args['c']+' muestras\n')
=======
        logger.writelines(datetime.datetime.today().isoformat()+'| Iniciado modo calibración con', args['c'],'muestras\n')
>>>>>>> f280dcd (Agregada estructura de directorios para Logging)
=======
        logger.writelines(datetime.datetime.today().isoformat()+'| Iniciado modo calibración con '+args['c']+' muestras\n')
>>>>>>> b22ecc4 (Arreglados algunos bugs)
        n_muestras = int(args['c'])
        modo = 1
    else:
        print('Modo normal\n')
        logger.writelines(datetime.datetime.today().isoformat()+'| Iniciado modo normal\n')
    
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    host = socket.gethostname()
    port = 45000  
    destino = (str(s.getsockname()[0]), port)
    print("Escuchando en el puerto :", port, "\n\n")
    s.bind(destino)  
    s.listen(1)
    conn, address = s.accept()  
    print("Conexión desde: " + str(address))
<<<<<<< HEAD
    aceptar_datos = 0
    parar_datos = 1
    it = 1
    
=======

    it = 0

>>>>>>> f280dcd (Agregada estructura de directorios para Logging)
    while True:
        try:
            aux = conn.recv(8*sys.getsizeof(float()))
            try:
                data = struct.unpack('8f',aux)
<<<<<<< HEAD
            except Exception as e:
                print(str(e))
=======
            except Exception as s:
                print(str(s))
>>>>>>> b22ecc4 (Arreglados algunos bugs)
                time.sleep(1)
                continue
                        
            if modo:
                if it==n_muestras:           
                    aux = struct.pack("=i",parar_datos)
                    conn.send(aux)
                    logger.writelines(datetime.datetime.today().isoformat()+'| Calibración pausada!\n')
                    input("Apriete una tecla para continuar")
                    it = 0
                    aux = struct.pack("=i",aceptar_datos)
                    conn.send(aux)
                else:
<<<<<<< HEAD
                    print("Restan", n_muestras-it, "muestras:", data)
                    logger.writelines(datetime.datetime.today().isoformat()+'| Calibración: '+str(data)+'\n')
                    aux = struct.pack("=i",aceptar_datos)
                    conn.send(aux)
            else:
                print("Recibido:",data)
                logger.writelines(datetime.datetime.today().isoformat()+'| Normal: '+str(data)+'\n')
                aux = struct.pack("=i",aceptar_datos)
                conn.send(aux)
=======
                    print("Restan", it, "muestras:", data)
                    logger.writelines(datetime.datetime.today().isoformat()+'| Calibración: '+str(data)+'\n')
            else:
                print("Recibido:",data)
<<<<<<< HEAD
                logger.writelines(datetime.datetime.today().isoformat()+'| Normal:',data,'\n')
>>>>>>> f280dcd (Agregada estructura de directorios para Logging)
=======
                logger.writelines(datetime.datetime.today().isoformat()+'| Normal: '+str(data)+'\n')
>>>>>>> b22ecc4 (Arreglados algunos bugs)

            it = it +1
        except Exception as e:
            print(str(e))
            logger.writelines(datetime.datetime.today().isoformat()+'| Excepcion: '+str(e)+'\n')
            conn.close()  # close the connection
            s.close()
            logger.close()
            break

def main():
    parser = argparse.ArgumentParser(prog="tcpServer")
    parser.add_argument("-c", metavar='n_muestras', help="Modo calibración. Se obtienen N lecturas y \
                                    se pausa esperando un input de teclado para N \
                                    nuevas adquisiciones. Se aborta el proceso ingresando 'q'.")
    args = vars(parser.parse_args())
    startServer(args)

if __name__ == "__main__":
    main()
