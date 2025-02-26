# from servidor.src.sockets.socket_handler import socket_main
from sockets.socket_handler import socket_main


def main():
    """
    Ejecuta el código principal del server

    Por ahora solo ejecuta el socket handler
    """
    socket_main()


if __name__ == "__main__":
    main()
