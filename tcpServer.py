
from ctypes import sizeof
import socket
import struct
import sys

# get the hostname
#server_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)  # get instance
print("\n\n########### Servidor TCP iniciado ############\n\n")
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

