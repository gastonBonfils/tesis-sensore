
from ctypes import sizeof
import socket
import struct
import sys
import os
import datetime
import argparse

def startServer(args:dict):
    print("\n\n########### Servidor TCP iniciado ############\n\n")
    # Inicializamos el logging
    log_name = 'logServer.log'
    logger = open(os.getcwd() +'/'+ log_name,'a')
    logger.writelines('*'*40+'\n')
    logger.writelines(datetime.datetime.today().isoformat()+': Logger iniciado\n')
    logger.writelines('*'*40+'\n')
    
    n_muestras = 0

    if(args['c']) is not None:
        print('Modo calibración con número de muestras:', args['c'],'\n')
        n_muestras = int(args['c'])
    else:
        print('Modo normal\n')
    
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    host = socket.gethostname()
    port = 45000  
    destino = (str(s.getsockname()[0]), port)
    print("Escuchando en el puerto :", port, "\n\n")
    s.bind(destino)  
    s.listen(1)
    conn, address = s.accept()  
    print("Conexión desde: " + str(address))

    it = n_muestras
    while True:
        try:
            aux = conn.recv(8*sys.getsizeof(float()))
            data = struct.unpack('8f',aux)
            if not data:
                break
            print("Dato recibido:", data)

            if it < 0:
                print("modo normal")
                os.wait(1)
                continue
            elif it == 0:
                
                input("Apriete una tecla para continuar")
                it = n_muestras
            else:
                print("modo calibración, restan", it, "muestras")
                it = it-1

        except Exception as e:
            print(str(e))
            conn.close()  # close the connection
            s.close()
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
