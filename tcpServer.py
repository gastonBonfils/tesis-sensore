
from ctypes import sizeof
import socket
import struct
import sys
import os
import datetime
import argparse

def startServer(c=False):
    if(c):
        # Inicializamos el logging
        log_name = 'logServer.log'

        logger = open(os.getcwd() +'/'+ log_name,'a')
        
        logger.writelines('*'*40+'\n')
        logger.writelines(datetime.datetime.today().isoformat()+': Logger iniciado\n')
        logger.writelines('*'*40+'\n')
        # logger.writelines(datetime.datetime.today().isoformat()+': Logger iniciado\n')
        # Obtenemos una instancia de socket TCP
        print("\n\n########### Servidor TCP iniciado ############\n\n")
        print('Modo calibración con número de muestras:', c.n_muestras,'\n')
        logger.close()
    else:
        print("\n\n########### Servidor TCP iniciado ############\n\n")
        print('Modo normal\n')

    logger.close()
    exit(0)

    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)




    host = socket.gethostname()
    port = 45000  
    destino = (str(s.getsockname()[0]), port)
    #print("Escuchando en el puerto :",s.getsockname()[0],"port:",port, "\n\n")
    print("Escuchando en el puerto :", port, "\n\n")
    s.bind(destino)  
    # configure how many client the server can listen simultaneously
    s.listen(3)
    conn, address = s.accept()  # accept new connection
    print("Conexión desde: " + str(address))

    while True:
        # receive data stream. it won't accept data packet greater than 1024 bytes
        try:
            aux = conn.recv(8*sys.getsizeof(float()))
            data = struct.unpack('8f',aux)
            if not data:
                # if data is not received break
                break
            print("Dato recibido:", data)
        except Exception as e:
            print(str(e))
            conn.close()  # close the connection
            s.close()
            break

def main():
    parser = argparse.ArgumentParser(prog="tcpServer")
    parser.add_argument("-c", help="Modo calibración. Se obtienen N lecturas y \
                                    se pausa esperando un input de teclado para N \
                                    nuevas adquisiciones. Se aborta el proceso ingresando 'q'.", metavar='n_muestras',action='store_true')
    # parser.add_argument("n_muestras", help="Cantidad de muestras por adquisición.", nargs=2, type=int)
    args = parser.parse_args()
    # startServer(args.c, args.n_muestras)

    startServer(args.c)

if __name__ == "__main__":
    main()
