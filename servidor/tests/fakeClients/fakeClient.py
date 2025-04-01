import socket
import random
import datetime
import time


def simular_datos(id, n=8, horas_viejas=2):
    """
    simula datos
    Parámetros:
    n     : que tantos datos viejos mandar
                por ejemplo si n=8, manda 1 dato nuevo y 8 viejos


    horas_viejas : de hace cuantas horas son los mensajes viejos
        NO SE ESTA USANDO


    devuelve:
    msg_list : lista de mensajes

    el formato ejemplo de un mensaje es
    "02 | 001cffffffffffff4e454832 |      0.11 |      4.57 |  45.2 |    100.31 | 2638 | 0 | 13.03 | 2025-02-06 - 11:44:29"
    """
    # random.seed(123)
    # msg_list = []

    # template de como es el mensaje SIN LA FECHA!!!!
    msg_template = (
        id
        + " | abbaffffabbaffffabbaffff | {:9.2f} | {:9.2f} | {:4.1f} | {:9.2f} | {:4.0f} | {:1.0f} | {:4.2f} | "
    )

    # simulacion del mensaje nuevo que se manda ahora
    # fecha_actual = datetime.now().strftime("%Y-%m-%d - %H:%M:%S")
    fecha_actual = datetime.datetime.now().strftime("%Y-%m-%d - %H:%M:%S")

    msg_list = []

    # simulo un mensaje usando variables uniformes random
    #    claramente los datos no se distribuyen así, ni son independientes
    nuevo_msg = (
        msg_template.format(
            random.normalvariate(15, 3),
            random.normalvariate(100, 15),
            random.normalvariate(40, 10),
            random.uniform(100, 200),
            random.uniform(0, 3000),
            random.randint(0, 1),
            random.uniform(10, 15),
        )
        + fecha_actual  # concateno la fecha acá
    )

    # print(nuevo_msg)

    msg_list.append(nuevo_msg)
    for i in range(n):
        # la fecha vieja es
        fecha_vieja = (
            datetime.datetime.now() - datetime.timedelta(hours=2, seconds=i)
        ).strftime("%Y-%m-%d - %H:%M:%S")
        msg = (
            msg_template.format(
                random.uniform(0, 30),
                random.uniform(0, 130),
                random.uniform(0, 100),
                random.uniform(100, 200),
                random.randint(1000, 3000),
                random.randint(0, 1),
                random.uniform(10, 15),
            )
            + fecha_vieja
        )
        msg_list.append(msg)
    return msg_list


def fakeClient(id, n, manual=False):
    """
    crea un cliente falso
    id : nombre
    n  : datos viejos
    """
    s = socket.socket()
    address = "127.0.0.1"  # localhost
    port = 45000

    # delay en segundos
    delay = 0.1
    s.connect((address, port))
    while True:
        try:

            # message = "02 | 001cffffffffffff4e454832 |      0.11 |      4.57 |  45.2 |    100.31 | 2638 | 0 | 13.03 | 2025-02-06 - 11:44:29"

            # simulo una lista de datos y los envio
            msg_list = simular_datos(id, n)
            for message in msg_list:
                print("Enviando ", message)
                time.sleep(delay)
                s.sendall(message.encode("utf8"))

            if manual:
                pausador = input("Presiona Enter para seguir mandando mensajes")
                try:
                    n = int(pausador)
                    if n == 0:
                        manual = not manual
                except:
                    pass

            else:
                time.sleep(1)
        except Exception as e:
            print("something's wrong with %s:%d. Exception is %s" % (address, port, e))


def testMode(manual=True):
    s = socket.socket()
    address = input("Dir del host: ")
    # address = "200.16.17.162"
    port = int(input("Puerto: (80 si es traefik): "))
    # port = 45000

    delay = 1
    s.connect((address, port))
    id = "09"

    while True:
        try:

            # message = "02 | 001cffffffffffff4e454832 |      0.11 |      4.57 |  45.2 |    100.31 | 2638 | 0 | 13.03 | 2025-02-06 - 11:44:29"

            # simulo una lista de datos y los envio
            msg_template = (
                id
                + " | abbaffffabbaffffabbaffff | {:9.2f} | {:9.2f} | {:4.1f} | {:9.2f} | {:4.0f} | {:1.0f} | {:4.2f} | "
            )

            fecha_actual = datetime.datetime.now().strftime("%Y-%m-%d - %H:%M:%S")
            nuevo_msg = (
                msg_template.format(
                    random.uniform(99, 100),
                    random.uniform(99, 100),
                    random.uniform(99, 100),
                    random.uniform(99, 100),
                    random.uniform(99, 100),
                    random.randint(0, 1),
                    random.uniform(99, 100),
                )
                + fecha_actual  # concateno la fecha acá
            )

            # msg_list = simular_datos(id, n)

            # for message in msg_list:
            # print("Enviando ", message)
            # time.sleep(delay)
            s.sendall(nuevo_msg.encode("utf8"))
            print("mandado", nuevo_msg)
            if manual:
                pausador = input("Presiona Enter para seguir mandando mensajes")
                try:
                    n = int(pausador)
                    if n == 0:
                        manual = not manual
                except:
                    pass

            else:
                time.sleep(1)
        except Exception as e:
            print("something's wrong with %s:%d. Exception is %s" % (address, port, e))


def manualMsg(manual=True):
    s = socket.socket()
    # address = input("Dir del host: ")
    address = "127.0.0.1"
    port = 45000

    delay = 1
    s.connect((address, port))
    id = "09"

    while True:
        try:

            # message = "02 | 001cffffffffffff4e454832 |      0.11 |      4.57 |  45.2 |    100.31 | 2638 | 0 | 13.03 | 2025-02-06 - 11:44:29"

            # simulo una lista de datos y los envio
            # msg_template = (
            #     id
            #     + " | 001cffffffffffff4e454832 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | "
            # )

            msg_template = input(
                "Copia/escribi el mensaje desde el id hasta antes de la fecha: \n"
            )

            fecha_actual = datetime.datetime.now().strftime("%Y-%m-%d - %H:%M:%S")
            nuevo_msg = msg_template + fecha_actual  # concateno la fecha acá

            # msg_list = simular_datos(id, n)

            # for message in msg_list:
            # print("Enviando ", message)
            # time.sleep(delay)
            s.sendall(nuevo_msg.encode("utf8"))
            print("mandado", nuevo_msg)
            if manual:
                pausador = input("Presiona Enter para seguir mandando mensajes")
                try:
                    n = int(pausador)
                    if n == 0:
                        manual = not manual
                except:
                    pass

            else:
                time.sleep(1)
        except Exception as e:
            print("something's wrong with %s:%d. Exception is %s" % (address, port, e))


def main():
    modo = input("Elegir modo\n1. Normal \n2. Modo test\n3. Modo manual \n")
    if modo == "2":
        testMode()
    elif modo == "3":
        manualMsg()
    else:

        fakeClient(id="03", n=0, manual=True)


if __name__ == "__main__":
    main()
