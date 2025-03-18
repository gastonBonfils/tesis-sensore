import json
import os
import matplotlib.pyplot as plt
import numpy as np

# RUTA_JSONS = os.path.join("src", "offsets")
RUTA_JSONS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "offsets")


def is_between(a, x, b):
    return min(a, b) <= x <= max(a, b)


def cargar_ajustes(molino):
    """
    toma
    molino (str) : id del molino en string

    devuelve el json cargado
    """
    ruta_final = os.path.join(RUTA_JSONS, f"offset_{molino}.json")
    with open(ruta_final, "r") as archivo:
        return json.load(archivo)


def aplicar_ajuste_temperatura(x_canal, temperatura, ajustes_json, caso):
    """
    devuelve la diferencia de aplicar el ajuste a la temperatura sobre el dato del canal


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


def aplicar_ajuste_temperatura_tormenta(x_canal_tormenta, temperatura, ajustes_json):
    return aplicar_ajuste_temperatura(
        x_canal=x_canal_tormenta,
        temperatura=temperatura,
        ajustes_json=ajustes_json,
        caso="tormenta",
    )


def aplicar_ajuste_temperatura_tiempo_bueno(
    x_canal_tiempo_bueno, temperatura, ajustes_json
):
    return aplicar_ajuste_temperatura(
        x_canal=x_canal_tiempo_bueno,
        temperatura=temperatura,
        ajustes_json=ajustes_json,
        caso="tiempo_bueno",
    )


def aplicar_ajuste(x_canal, ajustes_json, caso):
    """
    Aplica el segundo ajuste
    """
    ajuste_mv_a_v = ajustes_json.get(f"ajuste_canal_{caso}", {})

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


def aplicar_ajuste_tormenta(x_canal_tormenta, ajustes_json):
    return aplicar_ajuste(
        x_canal=x_canal_tormenta, ajustes_json=ajustes_json, caso="tormenta"
    )


def aplicar_ajuste_tiempo_bueno(x_canal_bueno, ajustes_json):
    return aplicar_ajuste(
        x_canal=x_canal_bueno, ajustes_json=ajustes_json, caso="tiempo_bueno"
    )


if __name__ == "__main__":

    ajustes = cargar_ajustes("02")
    # ajuste_temperatura_tormenta = ajustes.get("ajuste_temperatura_tormenta", {})
    # print(ajuste_temperatura_tormenta)
    x = 100
    temp = 50

    resultado = aplicar_ajuste_temperatura_tormenta(
        x_canal_tormenta=x, temperatura=temp, ajustes_json=ajustes
    )
    print(resultado)

    resultado = aplicar_ajuste_temperatura_tiempo_bueno(
        x_canal_tiempo_bueno=x, temperatura=temp, ajustes_json=ajustes
    )
    print(resultado)

    # Generate data from -3000 to 3000 equally spaced

    mv_values = np.linspace(-3000, 3000, num=1000)
    # Apply "aplicar_ajuste_tiempo_bueno" to each value in mv_values
    adjusted_values = [
        aplicar_ajuste_tormenta(x_canal_tormenta=mv, ajustes_json=ajustes)
        for mv in mv_values
    ]

    # Plot the original values against the adjusted values
    plt.figure(figsize=(10, 6))
    plt.plot(mv_values, adjusted_values, label="Adjusted Values (Tiempo tormenta)")
    plt.xlabel("Salida mv")
    plt.ylabel("Campo electrico V/m")
    plt.title("Graph of Original vs Adjusted Values (Tiempo tormentan)")
    plt.legend()
    plt.grid()
    # plt.show()
    plt.savefig("/home/gaston/Imágenes/tormenta.png")

    mv_values = np.linspace(-3000, 3000, num=1000)
    # Apply "aplicar_ajuste_tiempo_bueno" to each value in mv_values
    adjusted_values = [
        aplicar_ajuste_tiempo_bueno(x_canal_bueno=mv, ajustes_json=ajustes)
        for mv in mv_values
    ]

    # PARA QUE SE VEA BIEN DI VUELTA LOS PARAMETROS!! PA-RA-ME-TROS
    # Plot the original values against the adjusted values
    plt.figure(figsize=(10, 6))
    plt.plot(mv_values, adjusted_values, label="Adjusted Values (Tiempo bueno)")
    plt.xlabel("Salida mv")
    plt.ylabel("Campo electrico V/m")
    plt.title("Graph of Original vs Adjusted Values (Tiempo bueno)")
    plt.legend()
    plt.grid()
    # plt.show()
    plt.savefig("/home/gaston/Imágenes/tiempo_bueno.png")

    # Generate data for temperature adjustments
    temperatures = np.linspace(20, 80, num=1000)

    # Apply "aplicar_ajuste_temperatura_tormenta" to each temperature value
    adjusted_tormenta = [
        aplicar_ajuste_temperatura_tormenta(
            x_canal_tormenta=0, temperatura=temp, ajustes_json=ajustes
        )
        for temp in temperatures
    ]

    # Plot the temperature adjustments for "tormenta"
    plt.figure(figsize=(10, 6))
    plt.plot(temperatures, adjusted_tormenta, label="Adjusted Temperatures (Tormenta)")
    plt.xlabel("Temperatura (°C)")
    plt.ylabel("Ajuste")
    plt.title("Graph of Temperature Adjustments (Tormenta)")
    plt.legend()
    plt.grid()
    plt.savefig("/home/gaston/Imágenes/ajuste_temperatura_tormenta.png")

    # Apply "aplicar_ajuste_temperatura_tiempo_bueno" to each temperature value
    adjusted_tiempo_bueno = [
        aplicar_ajuste_temperatura_tiempo_bueno(
            x_canal_tiempo_bueno=0, temperatura=temp, ajustes_json=ajustes
        )
        for temp in temperatures
    ]

    # Plot the temperature adjustments for "tiempo bueno"
    plt.figure(figsize=(10, 6))
    plt.plot(
        temperatures,
        adjusted_tiempo_bueno,
        label="Adjusted Temperatures (Tiempo Bueno)",
    )
    plt.xlabel("Temperatura (°C)")
    plt.ylabel("Ajuste")
    plt.title("Graph of Temperature Adjustments (Tiempo Bueno)")
    plt.legend()
    plt.grid()
    plt.savefig("/home/gaston/Imágenes/ajuste_temperatura_tiempo_bueno.png")


def probar(a, b, c, d, e, t):
    return a * t**4 + b * t**3 + c * t**2 + d * t**1 + e
