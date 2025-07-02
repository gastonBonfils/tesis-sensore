"""
,,              ,[0.93] - [193.55]      ,Y=A*X + B       ,1.17e+01,9.81e+01,
,,CANAL TORMENTA,[-11.94] - [-202.61]   ,Y=A*X + B       ,-1.18e+01,-2.80e+01,
,,              ,[193.55] - [2147.78]   ,Y=A*X + B       ,1.60e+01,-4.22e+02,
,,              ,[-202.61] - [-2140.09] ,Y=A*X + B       ,-1.61e+01,-5.56e+02,
,,              ,[2147.78] - [2442.40]  ,Y=A*X² + B*X + C,5.26e-02,-2.15e+02,2.55e+05
,,              ,[-2140.09] - [-2437.63],Y=A*X² + B*X + C,5.38e-02,2.19e+02,2.56e+05

la pisada de rangos no afecta el resultado (parece quedarse con el segundo)
"""

import csv
import os
import re
import json

import numpy as np
import matplotlib.pyplot as plt

import pdb

RUTA_ACTUAL = os.path.dirname(os.path.abspath(__file__))
print(RUTA_ACTUAL)


def parsear_csv(ruta_csv):
    # Inicializar listas para cada categoría
    tiempo_bueno = []
    tiempo_tormenta = []

    temp_bueno = []
    temp_tormenta = []
    categoria_actual = None  # Control para saber en qué categoría estamos

    # Leer el archivo CSV
    with open(ruta_csv, newline="", encoding="utf-8") as csvfile:
        reader = csv.reader(csvfile)

        for row in reader:
            print(row)
            if not row or all(cell == "" for cell in row):  # Saltar filas vacías
                continue

            # Detectar si la fila marca un canal nuevo
            if row[0] == "CANAL TIEMPO BUENO":
                categoria_actual = "bueno"
            elif row[0] == "CANAL TORMENTA":
                categoria_actual = "tormenta"
            elif row[0] == "TEMPERATURA TORMENTA":
                categoria_actual = "temperatura_tormenta"
            elif row[0] == "TEMPERATURA TIEMPO BUENO":
                categoria_actual = "temperatura_tiempo_bueno"

            # Agregar datos a la categoría correspondiente
            if categoria_actual == "bueno":
                tiempo_bueno.append(row)
            elif categoria_actual == "tormenta":
                tiempo_tormenta.append(row)
            elif categoria_actual == "temperatura_tormenta":
                temp_tormenta.append(row)
            elif categoria_actual == "temperatura_tiempo_bueno":
                temp_bueno.append(row)

    # print(temp_bueno)
    # print(temp_tormenta)
    return tiempo_bueno, tiempo_tormenta, temp_bueno, temp_tormenta


def lista_to_datos(lista_datos):
    """
    toma un canal a la vez
    transforma la lista de listas de datos del estilo
    [['CANAL TORMENTA', '[0.93] - [193.55]', '2', '1.17e+01', '9.81e+01', ''],
     [...],
     [...],
     ...
     ]

    a la lista de los datos separados para despues mandarlos al json

    ajuste_canal_tormenta : [
        {
            rango : [0.93, 193.55],
            parametros : [1.17e+01, 9.81e+01]

        },
        {
            rango ...
            parametros ...
        }
        ...
    ]
    """
    lista_casos = []
    for caso in lista_datos:
        print("\n")
        print(caso)
        # caso sería un ['', '[11.94] - [-202.61], '2', '1.11e01', '8.12e01', '', ...]
        # primer elemento es el canal o vacio, se ignora

        # obtenemos el rango
        rango_lista = []
        rango_string = caso[1]
        # usamos regex para obtener el rango
        # pattern = pattern = r"\[\s*(-?inf|-?\d+(?:\.\d+)?)\s*-\s*(-?inf|-?\d+(?:\.\d+)?)\s*\]"
        # patron = r"\[\d| \]"
        match = re.findall(r"(?:[-]?inf)|(?:[-]?\d*\.\d+|-?\d+)", rango_string)

        print(match)

        input("pausa")

        if match and len(match) == 2:
            rango_inicio = float(match[0])
            rango_fin = float(match[1])
            print(f"[{rango_inicio}, {rango_fin}]")

            input("otra pausa \n")
            rango_lista = [rango_inicio, rango_fin]
        else:
            print("Error en el parseo de rango")
            exit()

        # obtenemos el grado
        # el grado no es utilizado como tal, sino mas bien verificaciones
        # grado = caso[2]

        # inicializamos la lista de parametros
        parametros = []
        # inicializamos flag e indice
        campos_validos = True
        i = 2  # i=2 porque vamos a ver i+1

        while campos_validos:
            try:
                # si esto falla es que estoy en el utlimo parametro
                dato = caso[i + 1]
            except:
                print(f"Parametros parseados, grado es {i-2} ")
                break
            try:
                dato = float(dato)
            except:
                print(f"Parametro vacío, grado es {i-2}")
                break
            # a paraemtros le agregamos tantos parametros haya
            parametros.append(dato)
            i += 1

        # if len(parametros) != int(grado):
        #     print(
        #         f"Error grave, parametros ({len(parametros)}) no coincide con grado ({grado})"
        #     )
        # lo subo a la listita
        caso_final = (rango_lista, parametros)
        lista_casos.append(caso_final)

    # bicho_retorno es lo que se devuelve para ser subido al json
    bicho_retorno = [
        {
            "rango": item[0],
            "parametros": item[1],
        }
        for item in lista_casos
    ]

    return bicho_retorno


def armar_json(ruta_csv):
    """
    Ensambla todo el json pareando el csv y eso

    """
    # parsear csv
    csv_tiempo_bueno, csv_tiempo_tormenta, csv_temp_bueno, csv_temp_tormenta = (
        parsear_csv(ruta_csv=ruta_csv)
    )
    # covertir la lista del csv al pseudo-dict
    dict_tiempo_bueno = lista_to_datos(csv_tiempo_bueno)
    dict_tiempo_tormenta = lista_to_datos(csv_tiempo_tormenta)

    dict_temp_bueno = lista_to_datos(csv_temp_bueno)
    dict_temp_tormenta = lista_to_datos(csv_temp_tormenta)
    print("\n\n\n")
    # print("TIEMPO BUENO: ", dict_tiempo_bueno)
    # print("TIEMPO MALO:  ", dict_tiempo_tormenta)

    data_json = {
        "ajuste_temperatura_tormenta": dict_temp_tormenta,
        "ajuste_temperatura_tiempo_bueno": dict_temp_bueno,
        "ajuste_canal_tormenta": dict_tiempo_tormenta,
        "ajuste_canal_tiempo_bueno": dict_tiempo_bueno,
    }

    json_string = json.dumps(data_json, indent=4)

    # Obtener el nombre del archivo sin la ruta
    nombre_archivo = os.path.basename(ruta_csv)
    nombre_sin_extension = os.path.splitext(nombre_archivo)[0]
    nombre_final = f"{nombre_sin_extension}.json"
    print(f"Escribiendo: {nombre_final}")

    dir_final = os.path.join(RUTA_ACTUAL, nombre_final)
    try:
        with open(dir_final, "w") as json_file:
            json_file.write(json_string)
    except Exception as e:
        print(f"Error grave al escribir el json\n {e}")

    return nombre_final


### FIN DE FUNCIONES PARA MANEJO DE ARCHIVOS

# -----------------------------------------------------------------------------
### INICIO DE FUNCIONES PARA TESTS DE GRAFICOS
### y de aplicacion de ajustes


def is_between(a, x, b):
    return min(a, b) <= x <= max(a, b)


def cargar_ajustes(nombre_json):
    """
    toma
    molino (str) : id del molino en string

    devuelve el json cargado
    """
    # lo casteo a int para que el input sea consistente
    # molino = int(molino)
    ruta_final = os.path.join(RUTA_ACTUAL, nombre_json)
    with open(ruta_final, "r") as archivo:
        return json.load(archivo)


def aplicar_ajuste(x_canal, ajustes_json, caso):
    """
    Aplica el segundo ajuste

    Este ajuste toma la entrada del canal en mv (x_canal)
    x_canal ya debería estar ajustado por el ajuste de temperatura
    y segun x_canal se aplica el ajuste sobre x_canal
    pasa a Voltios

    recibe:
    x_canal (float)     : entrada en mv según el canal
    ajustes_json (json) : archivo .json ya cargado
    caso (string)       : caso "tormenta" o "tiempo_bueno"
    """
    ajuste_mv_a_v = ajustes_json.get(f"ajuste_canal_{caso}", {})

    # PDB start for debugging
    # pdb.set_trace()

    # lo inicializo como None para hacer un checkeo post bucle
    x_final = None

    # itero sobre los casos que hay en cada categoria
    # por ejemplo este es solo 1
    for caso in ajuste_mv_a_v:
        rango = caso["rango"]

        # veo si cae en este rango, sino paso de caso
        if is_between(rango[0], x_canal, rango[1]):
            parametros = caso["parametros"]

            # obtengo el grado, por ejemplo si tengo 3 parametros el grado=3
            grado = len(parametros)

            x_final = 0
            # iterao sobre los parametros haciendo la sumatoria
            for i in range(grado):
                # con x = temperatura
                # y_diff = x**(grado-1) * a + x**(grado-2) ....
                x_final += x_canal ** (grado - (i + 1)) * parametros[i]

    # salgo del bucle, chequeo si x_final sigue siendo None (fuera de rango) y devuelvo
    if x_final is None:
        # se cambió el rango del offset del molino 2
        x_final = x_canal
        # + 45 * (-1 if x_canal > 0 else 1)
    return x_final


def aplicar_ajuste_tormenta(x_canal_tormenta, archivo_json):
    """
    wrapper para el caso de ajuste tormenta

    recibe:
    x_canal_tormenta (float)
    molino           (string o int)
    """
    ajustes = cargar_ajustes(archivo_json)
    return aplicar_ajuste(
        x_canal=x_canal_tormenta, ajustes_json=ajustes, caso="tormenta"
    )


def aplicar_ajuste_tiempo_bueno(x_canal_bueno, archivo_json):
    """
    wrapper para el caso de ajuste tormenta

    recibe:
    x_canal_bueno    (float)
    molino           (string o int)
    """
    ajustes = cargar_ajustes(archivo_json)
    return aplicar_ajuste(
        x_canal=x_canal_bueno, ajustes_json=ajustes, caso="tiempo_bueno"
    )


######################
def aplicar_ajuste_temperatura(x_canal, temperatura, ajustes_json, caso):
    """
    devuelve la diferencia de aplicar el ajuste a la temperatura sobre el dato del canal

    este ajuste es
    SEGUN temperatura --> APLICAR AJUSTE SOBRE temperatura = y_diff
    luego
    x_canal - y_diff

    recibe
    x_canal (float)     : entrada del canal (tormenta o tiempo bueno)
    temperatura (float) : temperatura interna
    ajustes_json (json) : archivo de ajustes ya cargado
    caso (string)       : caso de que canal es (si "tormenta" o "tiempo_bueno")


    """
    # ajustes = cargar_ajustes(molino)

    ajuste_temperatura = ajustes_json.get(f"ajuste_temperatura_{caso}", {})

    # inicializo y_diff como 0, pues es una diferencia
    y_diff = 0

    # itero sobre los casos que hay en cada categoria
    # por ejemplo este es solo 1
    for caso in ajuste_temperatura:
        rango = caso["rango"]

        # veo si cae en este rango, sino paso de caso
        if is_between(rango[0], temperatura, rango[1]):
            parametros = caso["parametros"]

            # obtengo el grado, por ejemplo si tengo 3 parametros el grado=3
            grado = len(parametros)
            # iterao sobre los parametros haciendo la sumatoria
            for i in range(grado):
                # con x = temperatura
                # y_diff = x**(grado-1) * a + x**(grado-2) ....
                y_diff += temperatura ** (grado - (i + 1)) * parametros[i]

    # salgo del bucle y devuelvo
    return x_canal - y_diff


def aplicar_ajuste_temperatura_tormenta(x_canal_tormenta, temperatura, nombre_json):
    """
    wrapper para el caso de ajuste tormenta

    recibe:
    x_canal_tormenta (float)
    temperatura      (float)
    nombre_json     (string o int)
    """
    ajustes = cargar_ajustes(nombre_json)
    return aplicar_ajuste_temperatura(
        x_canal=x_canal_tormenta,
        temperatura=temperatura,
        ajustes_json=ajustes,
        caso="tormenta",
    )


def aplicar_ajuste_temperatura_tiempo_bueno(x_canal_bueno, temperatura, nombre_json):
    """
    wrapper para el caso de ajuste tiempo bueno

    recibe:
    x_canal_bueno   (float)
    temperatura      (float)
    nombre_json     (string o int)
    """
    ajustes = cargar_ajustes(nombre_json)
    return aplicar_ajuste_temperatura(
        x_canal=x_canal_bueno,
        temperatura=temperatura,
        ajustes_json=ajustes,
        caso="tiempo_bueno",
    )


def test_grafico(nombre_json):

    mv_values = np.linspace(-3000, 3000, num=1000)
    # Apply "aplicar_ajuste_tiempo_bueno" to each value in mv_values
    adjusted_values = [
        aplicar_ajuste_tormenta(x_canal_tormenta=mv, archivo_json=nombre_json)
        for mv in mv_values
    ]
    plt.figure(figsize=(10, 6))
    plt.plot(
        mv_values,
        adjusted_values,
        label="Adjusted Values (Tiempo tormenta)",
        color="red",
    )
    plt.xlabel("Salida mv")
    plt.ylabel("Campo electrico V/m")
    plt.title("Graph of Original vs Adjusted Values (Tiempo tormentan)")
    # plt.ylim(-4000, 4000)
    # plt.xlim(-3000, 300)
    plt.legend()
    plt.grid()
    # plt.savefig(os.path.join(RUTA_ACTUAL, f"tt_{os.path.splitext(nombre_json)[0]}.png"))
    # plt.show()

    mv_values = np.linspace(-3000, 3000, num=1000)
    # Apply "aplicar_ajuste_tiempo_bueno" to each value in mv_values
    adjusted_values = [
        aplicar_ajuste_tiempo_bueno(x_canal_bueno=mv, archivo_json=nombre_json)
        for mv in mv_values
    ]

    # PARA QUE SE VEA BIEN DI VUELTA LOS PARAMETROS!! PA-RA-ME-TROS
    # Plot the original values against the adjusted values
    plt.figure(figsize=(10, 6))
    plt.plot(
        mv_values, adjusted_values, label="Adjusted Values (Tiempo bueno)", color="blue"
    )
    plt.xlabel("Salida mv")
    plt.ylabel("Campo electrico V/m")
    plt.title("Graph of Original vs Adjusted Values (Tiempo bueno)")
    plt.legend()
    plt.grid()
    # plt.xlim(-100, 200)
    # plt.ylim(-100, 200)
    # plt.show()
    # plt.savefig(os.path.join(RUTA_ACTUAL, f"tb_{os.path.splitext(nombre_json)[0]}.png"))

    test_grafico_unidos(nombre_json=nombre_json)


def test_grafico_unidos(nombre_json):
    mv_values = np.linspace(-3000, 3000, num=10000)

    # rango = int(input("rango: \n"))
    rango = 4000

    # Crear imagen, ax1 es campo tormenta
    fig, ax1 = plt.subplots(figsize=(14, 5))
    # ax1.set_title(f"Molino {molino}")
    # ax2 es tiempo bueno
    ax2 = ax1.twiny()
    # ax3 es descarga
    # ax3 = ax1.twinx()

    # ax1.set_ylabel("Tiempo tormenta $[V/m]$", color="red")
    ax1.set_ylim(-rango, rango)
    ax1.set_xlim(-rango * 0.1, rango * 0.1)
    ax1.plot(
        mv_values,
        [
            aplicar_ajuste_tormenta(x_canal_tormenta=mv, archivo_json=nombre_json)
            for mv in mv_values
        ],
        color="red",
        label="Tiempo Tormenta",
    )

    ax2.set_ylabel("Tiempo bueno $[V/m]$", color="blue")
    ax2.set_ylim(-rango, rango)
    ax2.set_xlim(-rango, rango)
    ax2.plot(
        mv_values,
        [
            aplicar_ajuste_tiempo_bueno(x_canal_bueno=mv, archivo_json=nombre_json)
            for mv in mv_values
        ],
        color="blue",
        label="Tiempo Bueno",
    )
    ax1.grid()

    # fig.savefig(
    #     os.path.join(RUTA_ACTUAL, f"comparacion_{os.path.splitext(nombre_json)[0]}.png")
    # )
    plt.show()


# armar_json(ruta_csv=archivo)
# tiempo_bueno, tiempo_tormenta = parsear_csv(archivo)

# print("\n\n\n")
# # Imprimir los resultados
# print("Tiempo Bueno:")
# for fila in tiempo_bueno:
#     print(fila)

# print("\nTiempo Tormenta:")
# for fila in tiempo_tormenta:
#     print(fila)


# print("PRUEBA TORMENTA")
# prueba_tormenta = lista_to_datos(tiempo_tormenta)

# print("PRUEBA TIEMPO BUENO")
# print(lista_to_datos(tiempo_bueno))


def json_picker():
    # Buscar todos los archivos .json en el directorio actual
    archivos_json = [f for f in os.listdir(RUTA_ACTUAL) if f.endswith(".json")]

    if not archivos_json:
        print("No se encontraron archivos .json en el directorio actual.")
        return

    # Crear un diccionario que mapea cada archivo .csv a un número
    archivos_dict = {i + 1: archivo for i, archivo in enumerate(archivos_json)}

    # Imprimir el diccionario
    print("Archivos disponibles:")
    for numero, archivo in archivos_dict.items():
        print(f"{numero}: {archivo}")

    numero = int(input("Ponga el numero del archivo que quiere usar: "))

    nombre_archivo = archivos_dict[numero]
    print(nombre_archivo)

    return nombre_archivo


def main_generar():
    """
    El main consiste en ver que archivos .csv se encuentran
    en la carpeta actual
    """

    # Buscar todos los archivos .csv en el directorio actual
    archivos_csv = [f for f in os.listdir(RUTA_ACTUAL) if f.endswith(".csv")]

    if not archivos_csv:
        print("No se encontraron archivos .csv en el directorio actual.")
        return

    # Crear un diccionario que mapea cada archivo .csv a un número
    archivos_dict = {i + 1: archivo for i, archivo in enumerate(archivos_csv)}

    # Imprimir el diccionario
    print("Archivos disponibles:")
    for numero, archivo in archivos_dict.items():
        print(f"{numero}: {archivo}")

    numero = int(input("Ponga el numero del archivo que quiere usar: "))

    nombre_archivo = archivos_dict[numero]
    print(nombre_archivo)
    ruta_archivo = os.path.join(RUTA_ACTUAL, nombre_archivo)

    nombre_json = armar_json(ruta_archivo)

    print("Generando graficos...")
    test_grafico(nombre_json=nombre_json)


def probar_grafico():
    nombre_archivo = json_picker()

    test_grafico(nombre_json=nombre_archivo)


def probar_valores():

    nombre_archivo = json_picker()

    while True:
        numerito = input("Valor a probar: ")
        # numerito = "0"
        # pdb.set_trace()
        try:
            numerito = float(numerito)
        except:
            print("Error de hacerlo float. Ponelo con . tipo 3.4, 3, 2.1")
            continue

        ajustado_bueno = aplicar_ajuste_tiempo_bueno(numerito, nombre_archivo)
        ajustado_tormenta = aplicar_ajuste_tormenta(numerito, nombre_archivo)

        print(f"Ajuste tiempo bueno: {ajustado_bueno}")
        print(f"Ajuste tiempo tormenta: {ajustado_tormenta}")

    # nombre_json = armar_json(ruta_archivo)

    # print("Generando graficos...")
    # test_grafico(nombre_json=nombre_json)


def probar_ajuste_temp():
    nombre_archivo = json_picker()

    while True:
        numerito = input("Valor a probar: ")
        temperautita = input("Temperatura: ")
        # numerito = "0"
        # pdb.set_trace()
        try:
            numerito = float(numerito)
        except:
            print("Error de hacerlo float. Ponelo con . tipo 3.4, 3, 2.1")
            continue

        ajustado_bueno = aplicar_ajuste_temperatura_tiempo_bueno(
            x_canal_bueno=numerito,
            temperatura=float(temperautita),
            nombre_json=nombre_archivo,
        )
        ajustado_tormenta = aplicar_ajuste_temperatura_tormenta(
            x_canal_tormenta=numerito,
            temperatura=float(temperautita),
            nombre_json=nombre_archivo,
        )

        print(f"Ajuste tiempo bueno: {ajustado_bueno}")
        print(f"Ajuste tiempo tormenta: {ajustado_tormenta}")
        print(
            """Recorda que el ajuste de temperatura es
              paso a temperatura por f(x), me da y_diff
              luego X_final = x_canal - y_diff
              El numero de arriba es el X_final
              """
        )


if __name__ == "__main__":
    entrada = input(
        "Que queres?\n1. Generar csv\n2. Probar grafico\n3. Probar valores\n4. Probar temp\n5. Probar grafico unidos\n"
    )
    if entrada == "1":
        main_generar()
    elif entrada == "2":
        probar_grafico()
    elif entrada == "3":
        probar_valores()
    elif entrada == "4":
        probar_ajuste_temp()
    elif entrada == "5":
        test_grafico_unidos(json_picker())
    # entrada = input("1 Para parsear archivo\nt Para recorrer csv ")
    # armar_json(ruta_csv=archivo)

    # if entrada == "t":
    #     parsear_csv(archivo)
    # else:
    #     armar_json(archivo)
