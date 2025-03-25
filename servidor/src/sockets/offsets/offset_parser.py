"""
,,              ,[0.93] - [193.55]      ,Y=A*X + B       ,1.17e+01,9.81e+01,
,,CANAL TORMENTA,[-11.94] - [-202.61]   ,Y=A*X + B       ,-1.18e+01,-2.80e+01,
,,              ,[193.55] - [2147.78]   ,Y=A*X + B       ,1.60e+01,-4.22e+02,
,,              ,[-202.61] - [-2140.09] ,Y=A*X + B       ,-1.61e+01,-5.56e+02,
,,              ,[2147.78] - [2442.40]  ,Y=A*X² + B*X + C,5.26e-02,-2.15e+02,2.55e+05
,,              ,[-2140.09] - [-2437.63],Y=A*X² + B*X + C,5.38e-02,2.19e+02,2.56e+05
"""

import csv
import os
import re
import json

RUTA_CSV = os.path.dirname(os.path.abspath(__file__))
print(RUTA_CSV)
archivo = os.path.join(RUTA_CSV, "prueba.csv")

# with open(archivo, "r", newline="") as csvfile:
#     reader = csv.reader(csvfile)
#     for row in reader:
#         print(row)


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
        match = re.findall(r"[-+]?\d*\.\d+|\d+", rango_string)

        if match and len(match) == 2:
            rango_inicio = float(match[0])
            rango_fin = float(match[1])
            # print(f"[{rango_inicio}, {rango_fin}]")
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
                print(f"Parametros parseados ")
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
    FALTA LO DE TEMPERATURA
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
    print("TIEMPO BUENO: ", dict_tiempo_bueno)
    print("TIEMPO MALO:  ", dict_tiempo_tormenta)

    data_json = {
        "ajuste_temperatura_tormenta": dict_temp_tormenta,
        "ajuste_temperatura_tiempo_bueno": dict_temp_bueno,
        "ajuste_canal_tormenta": dict_tiempo_tormenta,
        "ajuste_canal_tiempo_bueno": dict_tiempo_bueno,
    }

    json_string = json.dumps(data_json, indent=4)

    with open(os.path.join(RUTA_CSV, "prueba.json"), "w") as json_file:
        json_file.write(json_string)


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

if __name__ == "__main__":
    entrada = input("1 Para parsear archivo\nt Para recorrer csv ")
    # armar_json(ruta_csv=archivo)
    if entrada == "t":
        parsear_csv(archivo)
    else:
        armar_json(archivo)
