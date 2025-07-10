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
        x_final = x_canal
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

    # x_final
    x_final = 0
    # diferencia si x_canal es positivo o negativo
    signo = "positivo"
    if x_canal < 0:
        signo = "negativo"

    # cargo parametros por signo
    parametros_signo = ajuste_temperatura.get(f"{signo}", {})
    # print(f"Parametros para {signo} es: {parametros_signo}")

    # cargo los "parametros_base" y el "valor_base"
    parametros_base = parametros_signo.get("base", {})
    rango_base = parametros_base.get("rango", [])
    valor_base = parametros_base.get("valor_base", {})

    # print(f"Valor base para {caso} y {signo} es: {valor_base}")

    """
    Sería así: Si tengo temperatura=50, y canal tormenta=C donde C es negativo. Luego el valor final es
    x_final = -23.46  +( C - P(50))
    donde P es el polinomio
    """
    # x_final es siempre el valor base + algo
    # en caso que caiga en el rango base, simplemente es el valor base
    x_final = 0

    # caso que estamos en el rango base
    if is_between(rango_base[0], temperatura, rango_base[1]):
        x_final = x_canal
        return x_final

    # caso que no estamos en el rango base, entonces tengo que aplicar el polinomio
    else:
        # inicializo la diferencia
        p_temp = 0

        # cargo los polinomios
        polinomios = parametros_signo.get("polinomios", [])

        # itero sobre los polinomios, donde caso es el "par" rango y parametros
        for caso_pol in polinomios:
            rango = caso_pol["rango"]
            parametros = caso_pol["parametros"]

            # veo si cae en este rango, sino paso de caso
            if is_between(rango[0], temperatura, rango[1]):
                # obtengo el grado, por ejemplo si tengo 3 parametros el grado=3
                grado = len(parametros)

                # iterao sobre los parametros haciendo la sumatoria
                for i in range(grado):
                    # con x = temperatura
                    # y_diff = x**(grado-1) * a + x**(grado-2) ....
                    p_temp += temperatura ** (grado - (i + 1)) * parametros[i]

                # como ya encontré el rango, salgo del bucle
                print(f"{caso} P({temperatura}) = {p_temp:.2f}")
                break
        # ahora tengo la diferencia, entonces

        # print(f"base + (canal - P({temperatura})) = {valor_base + (x_canal - p_temp)}")
        # print("\n")
        # print(f"canal - (P({temperatura}) - base) = {x_canal - (p_temp - valor_base)}")

        x_final = x_canal + (p_temp - valor_base)
        # x_final = valor_base + (x_canal - p_temp)

        return x_final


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


def test_grafico_temperatura(nombre_json):
    """
    Test para graficar el ajuste de temperatura
    """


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

    #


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
        print(f"Ajuste tiempo bueno: {ajustado_bueno}")
        ajustado_tormenta = aplicar_ajuste_tormenta(numerito, nombre_archivo)

        print(f"Ajuste tiempo tormenta: {ajustado_tormenta}")
        print("\n")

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

        print("\n")
        # print(
        #     """Recorda que el ajuste de temperatura es
        #       paso a temperatura por f(x), me da y_diff
        #       luego X_final = x_canal - y_diff
        #       El numero de arriba es el X_final
        #       """
        # )


if __name__ == "__main__":
    entrada = input(
        "Que queres?\n1. Generar csv\n2. Probar grafico\n3. Probar valores\n4. Probar temp\n5. Probar grafico unidos\n"
    )
    # if entrada == "1":
    #     main_generar()
    if entrada == "2":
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
