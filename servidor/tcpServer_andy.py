from ctypes import sizeof
import socket
import struct
import sys
import os
import datetime
import argparse
import time

def startServer(args:dict):
    print("\n\n########### Servidor TCP iniciado ############\n\n")
    # Inicializamos el logging
    log_name = 'logServer.log'
    logger = open(os.getcwd() +'/'+ log_name,'a')
    logger.writelines('*'*44+'\n')
    logger.writelines(datetime.datetime.today().isoformat()+': Logger iniciado\n')
    logger.writelines('*'*44+'\n')
    
    n_muestras = 0
    modo = 0

    if(args['c']) is not None:
        print('Modo calibración con número de muestras:', args['c'],'\n')
        n_muestras = int(args['c'])
        modo = 1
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

    it = 0
    while True:
        try:
            aux = conn.recv(8*sys.getsizeof(float()))
            try:
                #print(str(aux))
                #data = struct.unpack('<fffff12s2i',aux) #95 pos en char
                data = struct.unpack('95s',aux)
                print("data:"+str(data[0]))

            except Exception as s:
                print(str(s))      
                #os.wait_ms(1000) 
                time.sleep(1)
                continue

            
            # if aux < 0:
            #     print("La llamada a receive devolvió:",aux)
            #     continue 
                        
            if modo:
                if it==n_muestras:           
                    input("Apriete una tecla para continuar")
                    it = 0
                else:
                    print("Modo calibración, restan", it, "muestras:", data)

            it = it +1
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

