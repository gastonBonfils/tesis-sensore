tormenta_negativos = [-4.44e-07, 1.42e-04, -1.21e-02, 3.55e-01, -2.68e01]


def probar_polinomio(x, coeficientes):
    """
    Evalúa un polinomio dado por sus coeficientes en un punto x.

    :param x: El valor en el que se evalúa el polinomio.
    :param coeficientes: Lista de coeficientes del polinomio, donde el índice representa el grado.
    :return: El valor del polinomio evaluado en x.
    """
    resultado = 0
    grado = len(coeficientes) - 1
    for i, coef in enumerate(coeficientes):
        exponente = grado - i
        # print(f"{coef} * X ** {exponente}")
        resultado += coef * (x ** (exponente))
    return resultado


# print(probar_polinomio(50, tormenta_negativos))

valor_base_tormenta_negativa = -23.46


while 1:
    x_canal = float(input("Ingrese el valor del canal NEGATIVO: "))
    temperatura = float(input("Ingrese la temperatura: "))
    temp_polinomiada = probar_polinomio(temperatura, tormenta_negativos)
    x_final = valor_base_tormenta_negativa + (x_canal - temp_polinomiada)

    print(f"P({temperatura}) = {temp_polinomiada:.2f}")
    print(f"El valor final  es: {x_final:.2f} mV")
    print("\n")
    # print(f"El valor del canal es: {x_canal:.2f} °C")
