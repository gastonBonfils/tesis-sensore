A = -6.24e-06
B = -1.16e-04
C = 1.65e-02
D = 2.35e-01
E = -2.08e01

xd = [A, B, C, D, E]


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
        print(f"{coef} * X ** {exponente}")
        resultado += coef * (x ** (exponente))
    return resultado


print(probar_polinomio(1000, xd))
