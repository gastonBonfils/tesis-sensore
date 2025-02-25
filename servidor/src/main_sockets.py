# from servidor.src.sockets.socket_handler import socket_main
from sockets.socket_handler import socket_main
from backend import api
def main():
    """
    Ejecuta el código principal del server

    INCOMPLETO
    Por ahora solo ejecuta el socket handler
    """
    print("Corriendo, creo")
    socket_main()
    # api.api_prueba()



if __name__ == "__main__":
    main()
