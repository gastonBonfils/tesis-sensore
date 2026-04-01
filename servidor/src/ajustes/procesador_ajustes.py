import json
import os
from sympy import symbols, sympify, lambdify, Piecewise
import numpy as np


RUTA_JSONS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ajustes_json")
TORMENTA = "tiempo_tormenta"
TIEMPO_BUENO = "tiempo_bueno"

ERROR = -1
TODO_OK = 0


def validar_expresion(expresion_string):
    """
    Toma la expresion (o condicion) string y valida si esta bien
    Se le agrega el criterio que solo courra x
    """
    x = symbols("x")

    allowed_symbols = {x}

    try:
        # primero vemos que no tenga simbolos invalidos
        res = sympify(expresion_string, locals={"x": x})
        if not res.free_symbols.issubset(allowed_symbols):
            raise ValueError(f"Expresión inválida: {expresion_string}")
        # return str(res)
        return TODO_OK, res  # hacerlo string si es en fastjapi
    except ValueError as e:
        print(e)
        return ERROR, e
    except Exception as e:
        print("Error", e)
        return ERROR, e


def caso_a_funcion(json, canal):
    """
    Dado un "ajutes_canal_tiempo_tormenta" o un "
    ....
    devuelve solo la funcion de ese

    """

    json_caso = None
    if canal in [TORMENTA, "tormenta"]:
        json_caso = json.get(f"ajuste_canal_{TORMENTA}", {})
    elif canal in [TIEMPO_BUENO, "bueno"]:
        json_caso = json.get(f"ajuste_canal_{TIEMPO_BUENO}", {})
    else:
        return ERROR, "Canal mal especificado"

    x = symbols("x")

    casos = []
    func_final = None
    for item in json_caso:
        condicion = item["condition"]
        expresion = item["expression"]

        # cond es la fun si todo bien, la exp ci todo mal
        err_cond, cond = validar_expresion(expresion_string=condicion)
        if err_cond != 0:
            return ERROR, cond

        err_fun, expr = validar_expresion(expresion_string=expresion)
        if err_fun != 0:
            return ERROR, expr

        casos.append((expr, cond))

    # terminé de procesar los casos
    try:
        if len(casos) == 0:
            return TODO_OK, func_final
        else:
            # Pruebo armar la h_final
            expr = Piecewise(*casos)
            func_final = lambdify(x, expr, "math")
            # print(h_tormenta(1000))
    except Exception as e:
        print("Error al crear la expresion final", e)
        return (
            ERROR,
            e,
        )

    return TODO_OK, func_final


def json_a_funcion(json):
    """
    @returns:  err, h_tormenta, h_bueno
    Funcion encargada de tomar el json, parsearlo y
    devolver la funcion lambidifccada

    El json es de la forma

    {
        "ajuste_canal_tiempo_tormenta" : [

            {"expression": "x*10", "condition": "True?"},
        ],
        "ajuste_canal_tiempo_bueno" : [
            {"expression": "x*10", "condition": "(-100<x) & (x<100)"},
            {"expression": "x*2", "condition": "(x>100) | (x<-100)"},
            ...
        ]
    }

    """

    funciones_tiempo_tormenta = json.get(f"ajuste_canal_{TORMENTA}", {})

    funciones_tiempo_bueno = json.get(f"ajuste_canal_{TIEMPO_BUENO}", {})
    x = symbols("x")

    # Procesamos la funcion tiempo tormenta
    casos_tormenta = []
    h_tormenta = None
    for item in funciones_tiempo_tormenta:
        condicion = item["condition"]
        expresion = item["expression"]

        # cond es la fun si todo bien, la exp ci todo mal
        err_cond, cond = validar_expresion(expresion_string=condicion)
        if err_cond != 0:
            return ERROR, cond, None

        err_fun, expr = validar_expresion(expresion_string=expresion)
        if err_fun != 0:
            return ERROR, expr, None

        # try:
        #     # probamos pasarlas a simbolos
        #     cond = sympify(condicion, locals={"x": x})
        #     expr = sympify(expresion, locals={"x": x})
        casos_tormenta.append((expr, cond))
        # except Exception as e:
        #     print("Error al hacer sympify", e)
        #     return ERROR, e

    # terminé de procesar los casos
    try:
        if len(casos_tormenta) == 0:
            h_tormenta = None
        else:
            # Pruebo armar la h_final
            expr_tormenta = Piecewise(*casos_tormenta)
            h_tormenta = lambdify(x, expr_tormenta, "math")
            # print(h_tormenta(1000))
    except Exception as e:
        print("Error al crear la expresion final TORMENTA", e)
        return ERROR, e, None

    # ya tengo la h_tormenta lista en h_tormenta xd!

    # -------
    # Procesamos la funcion tiempo bueno
    casos_buenos = []
    h_buenos = None
    for item in funciones_tiempo_bueno:
        condicion = item["condition"]
        expresion = item["expression"]

        err_cond, cond = validar_expresion(expresion_string=condicion)
        if err_cond != 0:
            return ERROR, cond, None

        err_fun, expr = validar_expresion(expresion_string=expresion)
        if err_fun != 0:
            return ERROR, expr, None

        casos_buenos.append((expr, cond))

        # try:
        #     # probamos pasarlas a simbolos
        #     cond = sympify(condicion, locals={"x": x})
        #     expr = sympify(expresion, locals={"x": x})
        #     casos_buenos.append((expr, cond))
        # except Exception as e:
        #     print("Error al hacer sympify", e)
        #     return ERROR, e

    # terminé de procesar los casos
    try:
        if len(casos_buenos) == 0:
            h_buenos = None
        else:
            # Pruebo armar la h_final
            expr_bueno = Piecewise(*casos_buenos)
            h_buenos = lambdify(x, expr_bueno, "math")

    except Exception as e:
        print("Error al crear la expresion final BUENO", e)
        return ERROR, e, None

    # TA TO BIEN!!!

    return TODO_OK, h_tormenta, h_buenos


def get_funcion_ajuste(sensor_id):
    """
    Dado un id, abre el archivo y te da las dos funciones
    """
    # lo pasamos a int por tema de consistencia
    sensor_id = int(sensor_id)
    try:
        with open(os.path.join(RUTA_JSONS, f"ajustes_{sensor_id}.json")) as file:
            err, h_tormenta, h_buenos = json_a_funcion(json.load(file))
            return h_tormenta, h_buenos
    except Exception as e:
        identity_function = lambda x: x
        return identity_function, identity_function


# def generar_datos(func_ajuste, min=-3000, max=3000):
#     """
#     Genera datos de ajuste para probar
#     """
#     x_vals = np.linspace(min, max, 8000)
#     y_vals = [func_ajuste(x) for x in x_vals]
#     return x_vals, y_vals


# if __name__ == "__main__":
#     # with open(os.path.join(RUTA_JSONS, "ajustes_01.json")) as file:
#     #     err, h_tormenta, h_buenos = json_a_funcion(json.load(file))

#     #     if err == TODO_OK:
#     #         print(f"ht(100) = {h_tormenta(100)}")
#     #         print(f"hb(0) = {h_buenos(0)}")

#     f_tormenta, h_bueno = get_funcion_ajuste(sensor_id=1)

#     while True:
#         try:
#             entrada = float(input("numerito waso: "))
#             print(f_tormenta(entrada))
#             print(h_bueno(entrada))
#         except:
#             print("chau")
#             break
