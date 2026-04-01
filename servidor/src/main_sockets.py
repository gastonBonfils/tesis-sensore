# from servidor.src.sockets.socket_handler import socket_main
from sockets.socket_handler import socket_main

from db.declarative_base import Base, engine


def main():
    """
    Ejecuta el código principal del server

    Por ahora solo ejecuta el socket handler
    """

    Base.metadata.create_all(engine)

    socket_main()


if __name__ == "__main__":
    main()
