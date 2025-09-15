import json
import os
import matplotlib.pyplot as plt
import numpy as np

# RUTA_JSONS = os.path.join("src", "offsets")
RUTA_JSONS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "offsets")

"""
¿Que es un ajuste?
estoy llamando a los ajustes a los archivos .json que se encuentran en la
carpeta offsets

¿Como se compone un ajuste?
Para cada tipo de ajuste:
    - temperatura tormenta
    - temperatura tiempo bueno
    - canal tormenta
    - canal tiempo bueno
Se especifica una lista de tipo (rango, parametros), por ejemplo
[{rango : [0.93, 193.55], parametros : [1.17e01, 9.81e01]}, {rango : [...], parametros : [...]}]
donde los parametros estan en orden a, b, c ...
por ejemplo
[1.17e01, 9.81e01] --> a = 1.17e01, b = 9.81e01
[1.0e1 ,1.17e01, 9.81e01] --> a=1.0e1, b = 1.17e01, c = 9.81e01

Luego por cada función se carga el ajuste correcto y se van recorriendo 
los rangos hasta que el dato de entrada caiga en el rango y se aplica
el ajuste con dichos parametros


TODO: especificacion mas precisa sobre el .json
"""


def is_between(a, x, b):
    a = float(a)
    b = float(b)
    x = float(x)
    return min(a, b) <= x <= max(a, b)


def cargar_ajustes(molino):
    """
    toma
    molino (str) : id del molino en string

    devuelve el json cargado
    """
    # lo casteo a int para que el input sea consistente
    molino = int(molino)
    ruta_final = os.path.join(RUTA_JSONS, f"offset_{molino}.json")
    try:
        with open(ruta_final, "r") as archivo:
            return json.load(archivo)
    except:
        ruta_respaldo = os.path.join(RUTA_JSONS, f"offset_1.json")
        with open(ruta_respaldo, "r") as archivo:
            return json.load(archivo)


def aplicar_ajuste_temperatura_VIEJO(x_canal, temperatura, ajustes_json, caso):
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
                y_diff += temperatura ** (grado - (i + 1)) * float(parametros[i])

    # salgo del bucle y devuelvo
    return x_canal - y_diff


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
    try:
        parametros_signo = ajuste_temperatura.get(f"{signo}", {})
    except:
        # caso urgencia si no hay parametros para el signo
        # llamamos a la funcion vieja en vez de explotar y morir
        # if not parametros_signo:
        return aplicar_ajuste_temperatura_VIEJO(
            x_canal=x_canal,
            temperatura=temperatura,
            ajustes_json=ajustes_json,
            caso=caso,
        )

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
                # print(f"{caso} P({temperatura}) = {p_temp:.2f}")
                break
        # ahora tengo la diferencia, entonces

        # print(f"base + (canal - P({temperatura})) = {valor_base + (x_canal - p_temp)}")
        # print("\n")
        # print(f"canal - (P({temperatura}) - base) = {x_canal - (p_temp - valor_base)}")

        x_final = x_canal + (p_temp - valor_base)
        # x_final = valor_base + (x_canal - p_temp)

        return x_final


def aplicar_ajuste_temperatura_tormenta(x_canal_tormenta, temperatura, molino):
    ajustes = cargar_ajustes(molino)
    return aplicar_ajuste_temperatura(
        x_canal=x_canal_tormenta,
        temperatura=temperatura,
        ajustes_json=ajustes,
        caso="tormenta",
    )


def aplicar_ajuste_temperatura_tiempo_bueno(x_canal_tiempo_bueno, temperatura, molino):
    ajustes = cargar_ajustes(molino)
    return aplicar_ajuste_temperatura(
        x_canal=x_canal_tiempo_bueno,
        temperatura=temperatura,
        ajustes_json=ajustes,
        caso="tiempo_bueno",
    )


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
                x_final += x_canal ** (grado - (i + 1)) * float(parametros[i])

    # salgo del bucle, chequeo si x_final sigue siendo None (fuera de rango) y devuelvo
    if x_final is None:
        # se cambió el rango del offset del molino 2
        x_final = x_canal
        # + 45 * (-1 if x_canal > 0 else 1)
    return x_final


def aplicar_ajuste_tormenta(x_canal_tormenta, molino):
    """
    wrapper para el caso de ajuste tormenta

    recibe:
    x_canal_tormenta (float)
    molino           (string o int)
    """
    ajustes = cargar_ajustes(molino)
    return aplicar_ajuste(
        x_canal=x_canal_tormenta, ajustes_json=ajustes, caso="tormenta"
    )


def aplicar_ajuste_tiempo_bueno(x_canal_bueno, molino):
    """
    wrapper para el caso de ajuste tormenta

    recibe:
    x_canal_bueno    (float)
    molino           (string o int)
    """
    ajustes = cargar_ajustes(molino)
    return aplicar_ajuste(
        x_canal=x_canal_bueno, ajustes_json=ajustes, caso="tiempo_bueno"
    )


def aplicar_ambos_ajustes_tormenta(x_canal_tormenta, temperatura, molino):
    x_canal_corregido = aplicar_ajuste_temperatura_tormenta(
        x_canal_tormenta,
        temperatura,
        molino,
    )
    x_final = aplicar_ajuste_tormenta(x_canal_corregido, molino)
    return x_final


def aplicar_ambos_ajustes_tiempo_bueno(x_canal_bueno, temperatura, molino):
    x_canal_corregido = aplicar_ajuste_temperatura_tiempo_bueno(
        x_canal_bueno,
        temperatura,
        molino,
    )
    x_final = aplicar_ajuste_tiempo_bueno(x_canal_corregido, molino)
    return x_final


def prueba_ruta():
    return RUTA_JSONS


if __name__ == "__main__":

    ajustes = cargar_ajustes("02")
    # ajuste_temperatura_tormenta = ajustes.get("ajuste_temperatura_tormenta", {})
    # print(ajuste_temperatura_tormenta)
    x = -40.40
    temp = 52.3

    resultado = aplicar_ajuste_temperatura_tormenta(
        x_canal_tormenta=x, temperatura=temp, molino=2
    )
    print("Temp: ", resultado)
    segundo_ajuste = aplicar_ajuste_tormenta(x_canal_tormenta=resultado, molino=2)
    print("Luego da: ", segundo_ajuste)

    resultado = aplicar_ajuste_temperatura_tiempo_bueno(
        x_canal_tiempo_bueno=x, temperatura=temp, molino=2
    )
    print(resultado)

    # Generate data from -3000 to 3000 equally spaced

    mv_values = np.linspace(-3000, 3000, num=1000)
    # Apply "aplicar_ajuste_tiempo_bueno" to each value in mv_values
    adjusted_values = [
        aplicar_ajuste_tormenta(x_canal_tormenta=mv, molino=2) for mv in mv_values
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
        aplicar_ajuste_tiempo_bueno(x_canal_bueno=mv, molino=2) for mv in mv_values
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
    plt.xlim(-100, 200)
    plt.ylim(-100, 200)
    # plt.show()
    plt.savefig("/home/gaston/Imágenes/tiempo_bueno.png")

    # Generate data for temperature adjustments
    # temperatures = np.linspace(20, 80, num=1000)

    # # Apply "aplicar_ajuste_temperatura_tormenta" to each temperature value
    # adjusted_tormenta = [
    #     aplicar_ajuste_temperatura_tormenta(
    #         x_canal_tormenta=0, temperatura=temp, molino=2
    #     )
    #     for temp in temperatures
    # ]

    # # Plot the temperature adjustments for "tormenta"
    # plt.figure(figsize=(10, 6))
    # plt.plot(temperatures, adjusted_tormenta, label="Adjusted Temperatures (Tormenta)")
    # plt.xlabel("Temperatura (°C)")
    # plt.ylabel("Ajuste")
    # plt.title("Graph of Temperature Adjustments (Tormenta)")
    # plt.legend()
    # plt.grid()
    # plt.savefig("/home/gaston/Imágenes/ajuste_temperatura_tormenta.png")

    # # Apply "aplicar_ajuste_temperatura_tiempo_bueno" to each temperature value
    # adjusted_tiempo_bueno = [
    #     aplicar_ajuste_temperatura_tiempo_bueno(
    #         x_canal_tiempo_bueno=0, temperatura=temp, ajustes_json=ajustes
    #     )
    #     for temp in temperatures
    # ]

    # # Plot the temperature adjustments for "tiempo bueno"
    # plt.figure(figsize=(10, 6))
    # plt.plot(
    #     temperatures,
    #     adjusted_tiempo_bueno,
    #     label="Adjusted Temperatures (Tiempo Bueno)",
    # )
    # plt.xlabel("Temperatura (°C)")
    # plt.ylabel("Ajuste")
    # plt.title("Graph of Temperature Adjustments (Tiempo Bueno)")
    # plt.legend()
    # plt.grid()
    # plt.savefig("/home/gaston/Imágenes/ajuste_temperatura_tiempo_bueno.png")


def probar(a, b, c, d, e, t):
    return a * t**4 + b * t**3 + c * t**2 + d * t**1 + e
