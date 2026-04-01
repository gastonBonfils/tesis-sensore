import socket
import random
import datetime
import time
import datetime


def formatearMsg(defectuoso=False, full_msg_template="", id=1, malas_vibras=1):
    fecha_actual = datetime.datetime.now().strftime("%Y-%m-%d - %H:%M:%S")
    tt = random.uniform(700, 800) + datetime.datetime.now().minute * 10.0
    # tt = tt * datetime.datetime.now().hour % 2
    tb = random.uniform(-100, 100) + datetime.datetime.now().minute * 10.0

    if defectuoso:
        tt = 0.0
    nuevo_msg = (
        full_msg_template.format(
            tt * malas_vibras,
            tb * malas_vibras,
            random.uniform(10, 40),
            random.uniform(30, 40),
            random.uniform(2800, 3000),
            0,
            random.uniform(10, 15),
        )
        + fecha_actual  # concateno la fecha acá
    )

    return nuevo_msg


def manualMsg(manual=True):
    s = socket.socket()
    # address = input("Dir del host: ")
    address = "127.0.0.1"
    port = 45000

    id_input = input("Elegir id (formato) 0X: ")
    full_msg_template = (
        f"{id_input}"
        + " | abbaffffabbaffffabbaffff | {:9.2f} | {:9.2f} | {:4.1f} | {:9.2f} | {:4.0f} | {:1.0f} | {:4.2f} | "
    )

    msg_control = (
        f" c | {id_input}"
        + f" | abbaffffabbaffffabbaffff | {datetime.datetime.now()} | {datetime.datetime.now()} | - | - | -  "
    )
    delay = 1.5
    s.connect((address, port))

    s.sendall(msg_control.encode("utf8"))

    while True:
        entrada = int(
            input(
                """
        1. Mandar mensajes automaticos normales
        6. Mandar un solo mensaje normal
        2. Mandar mensaje defectuoso (con campos mal) (NO ANDA BIEN)
        3. Mandar mensaje sin campos
        4. Mandar automaticos random
        5. Mandar mensaje a mano
        """
            )
        )
        message = ""

        if entrada == 1:
            while True:
                message = formatearMsg(
                    defectuoso=False, full_msg_template=full_msg_template, id=id_input
                )
                print("Enviando ", message)
                time.sleep(delay)
                s.sendall(message.encode("utf8"))

        elif entrada == 11:
            while True:
                message = formatearMsg(
                    defectuoso=False,
                    full_msg_template=full_msg_template,
                    id=id_input,
                    malas_vibras=-1,
                )
                print("Enviando ", message)
                time.sleep(delay)
                s.sendall(message.encode("utf8"))

        elif entrada == 2:
            message = formatearMsg(defectuoso=True, full_msg_template=full_msg_template)
        elif entrada == 3:
            message = formatearMsg(
                defectuoso=False, full_msg_template=full_msg_template
            )
            message = message[: random.randint(100, 114)]

        elif entrada == 5:
            message = input(
                "Pone tu msg desde el | id en hex hasta la | antes de la hora SIN LAS |: \n"
            )
            hora_acutal = datetime.datetime.now().strftime("%Y-%m-%d - %H:%M:%S")
            message = f"{id_input} | {message} | {hora_acutal}"

        elif entrada == 4:
            bicho = "abbaffffabbaffffabbaffff |    0.0 |    106.25 | 20.5 |    146.02 | 2262 | 0 | 13.47"
            hora_acutal = datetime.datetime.now().strftime("%Y-%m-%d - %H:%M:%S")
            message = f"{id_input} | {bicho} | {hora_acutal}"

        elif entrada == 55:
            sms = input("Escribi tal cual se va a mandar:")
            message = sms

        else:
            message = formatearMsg(
                defectuoso=False, full_msg_template=full_msg_template
            )

        print("Enviando ", message)
        s.sendall(message.encode("utf8"))
        time.sleep(delay)


manualMsg()
