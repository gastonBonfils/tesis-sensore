A = -6.24e-06
B = -1.16e-04
C = 1.65e-02
D = 2.35e-01
E = -2.08e01

xd = [A, B, C, D, E]

coefs_tb = [1.054, 3.909]
# coefs_tt =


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


# print(probar_polinomio(1000, xd))

while 1:
    x_canal = float(input("Ingrese el valor del canal: "))
    # que_canal = input("1. Tormenta\n2. Bueno\nSeleccione el canal: ")

    # coefs

    x_final = probar_polinomio(x_canal, coefs_tb)

    print(f"P({x_canal} mV) = {x_final:.2f} V/m")

    # print(f"El valor final  es: {x_final:.2f} mV")
    print("\n")
    # print(f"El valor del canal es: {x_canal:.2f} °C")
