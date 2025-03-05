import socket
import random
import datetime
import time


def simular_datos(id):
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
        + " | 001cffffffffffff4e454832 | {:9.2f} | {:9.2f} | {:4.1f} | {:9.2f} | {:4.0f} | {:1.0f} | {:4.2f} | "
    )

    # simulacion del mensaje nuevo que se manda ahora
    # fecha_actual = datetime.now().strftime("%Y-%m-%d - %H:%M:%S")
    
    # fecha_vieja = ( 
    #     datetime.datetime.now() - datetime.timedelta(hours=2, seconds=i)
    # ).strftime("%Y-%m-%d - %H:%M:%S")

    msg_list = []

    for i in range(10000):
    # simulo un mensaje usando variables uniformes random
    #    claramente los datos no se distribuyen así, ni son independientes

        fecha_actual_0 = (
            datetime.datetime.now() - datetime.timedelta(seconds=i*5)
        ).strftime("%Y-%m-%d - %H:%M:%S")
        nuevo_msg_0 = (
            msg_template.format(
                random.uniform(0, 30),
                random.uniform(0, 130),
                random.uniform(0, 30),
                random.uniform(100, 200),
                random.randint(1000, 3000),
                random.randint(0, 1),
                random.uniform(10, 15),
            )
            + fecha_actual_0  # concateno la fecha acá
        )
        msg_list.append(nuevo_msg_0)

        fecha_actual_1 = (
            datetime.datetime.now() - datetime.timedelta(hours=3, seconds=i*5)
        ).strftime("%Y-%m-%d - %H:%M:%S")
        nuevo_msg_1 = (
            msg_template.format(
                random.uniform(0, 30),
                random.uniform(0, 130),
                random.uniform(30, 50),
                random.uniform(100, 200),
                random.randint(1000, 3000),
                random.randint(0, 1),
                random.uniform(10, 15),
            )
            + fecha_actual_1  # concateno la fecha acá
        )
        msg_list.append(nuevo_msg_1)

        fecha_actual_2 = (
            datetime.datetime.now() - datetime.timedelta(hours=6, seconds=i*5)
        ).strftime("%Y-%m-%d - %H:%M:%S")
        nuevo_msg_2 = (
            msg_template.format(
                random.uniform(0, 30),
                random.uniform(0, 130),
                random.uniform(50, 100),
                random.uniform(100, 200),
                random.randint(1000, 3000),
                random.randint(0, 1),
                random.uniform(10, 15),
            )
            + fecha_actual_2  # concateno la fecha acá
        )
        msg_list.append(nuevo_msg_2)
    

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
    delay = 0.01
    s.connect((address, port))
    while True:
        try:

            # message = "02 | 001cffffffffffff4e454832 |      0.11 |      4.57 |  45.2 |    100.31 | 2638 | 0 | 13.03 | 2025-02-06 - 11:44:29"

            # simulo una lista de datos y los envio
            msg_list = simular_datos(id)
            for message in msg_list:
                print("Enviando ", message)
                time.sleep(delay)
                s.sendall(message.encode("utf8"))

            # if manual:
            #     pausador = input("Presiona Enter para seguir mandando mensajes")
            else:
                time.sleep(1)
        except Exception as e:
            print("something's wrong with %s:%d. Exception is %s" % (address, port, e))


def main():
    fakeClient(id="03", n=8, manual=True)


if __name__ == "__main__":
    main()
