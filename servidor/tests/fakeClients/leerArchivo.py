from datetime import datetime
import socket
import time


def parsear_linea(linea):
    """
    la forma de la linea es
    1 |  0016ffffffffffff4e454832  | -53.84 | -614.17 | 36.4 | 10.78 | 2611 | 1 | 11.01 | 2025-09-26 11:16:37

    te debe retornar la string si la id
    y sin la fecha
    """

    partes = [p.strip() for p in linea.split("|")]
    resultado = " | ".join(partes[1:-1])

    return resultado


def agregar_id_fecha(linea_recortada, id, fecha):
    """
    agrega id y fecha a la linea linea_recortada de
    parsear_linea
    """
    linea_final = f"{id} | {linea_recortada} | {fecha}"
    return linea_final


def recomponer_linea(linea, id, fecha):
    return agregar_id_fecha(parsear_linea(linea), id, fecha)


def ahora():
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def leer_linea_y_mandar(s, archivo, id, salteo=0):
    """
    lee linea por linea el archivo y va mandando los datos
    """

    linea_control = (
        f"c | {id} |  0008ffffffffffff4e454832 | {ahora()} | {ahora()} | - | - | 0"
    )
    enviar_por_socket(s, linea_control)

    time.sleep(1)

    with open(archivo, "r") as f:
        for _ in range(salteo):
            next(f, None)  # saltea líneas
        for linea in f:
            fecha_actual = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            linea_a_mandar = recomponer_linea(linea, id, fecha_actual)

            # enviar por el socket
            enviar_por_socket(s, linea_a_mandar)

            time.sleep(1)


def enviar_por_socket(s, linea):
    print("Enviando", linea)
    s.sendall(linea.encode("utf8"))


import sys


def main():
    """
    inicializa el socket
    te pide nombre del archivo e id
    arranca el socket si el archivo y el id son validos
    """
    if len(sys.argv) < 3:
        print("Uso: python script.py <id> <filename> [salteo]")
        sys.exit(1)

    id_a_usar = sys.argv[1]
    filename = sys.argv[2]
    salteo_int = int(sys.argv[3]) if len(sys.argv) > 3 else 0

    print(f"id: {id_a_usar}")
    print(f"file: {filename}")
    print(f"salteo: {salteo_int}")

    print("Iniciando socket")
    s = socket.socket()
    # address = input("Dir del host: ")
    # address = "200.16.17.18"
    address = "0.0.0.0"
    port = 45000
    s.connect((address, port))
    if s:
        print("Exito al conectar")
    else:
        print("Error?")
        exit(1)
    while True:
        leer_linea_y_mandar(s, filename, id_a_usar, salteo_int)


if __name__ == "__main__":
    main()

linea_prueba = "1 |  0016ffffffffffff4e454832  | -53.84 | -614.17 | 36.4 | 10.78 | 2611 | 1 | 11.01 | 2025-09-26 11:16:37"
linea_recortada = parsear_linea(linea_prueba)

linea_renovada = agregar_id_fecha(
    linea_recortada, "55", datetime.now().strftime("%Y-%m-%d %H:%M:%S")
)

print(linea_renovada)

linea_renovada2 = recomponer_linea(
    linea_prueba, "55", datetime.now().strftime("%Y-%m-%d %H:%M:%S")
)
