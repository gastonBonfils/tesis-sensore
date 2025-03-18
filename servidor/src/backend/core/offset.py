# funcion auxiliar para facilitar
def is_between(a, x, b):
    return min(a, b) <= x <= max(a, b)


params_temp_tormenta_2 = {
    "a": -6.16e-05,
    "b": 1.11e-02,
    "c": -8.35e-01,
    "d": 2.90e01,
    "e": -3.80e02,
}

params_temp_bueno_2 = {
    "a": -4.57e-04,
    "b": 7.76e-02,
    "c": -5.93e00,
    "d": 2.15e02,
    "e": -2.97e03,
}


"""
Como es el ajuste?
El sensor mide:
Temperatura (TEMP)
Campo tormenta  --> lo llamemos X_CT
Tiempo bueno    --> lo llamemos X_TB

primero calcuclo

Y1_CT = ajustePorTemp(X_CT) (segun TEMP)

Luego mi duda es si

Y2_CT = ajuste(Y1_CT) (Segun Y1_CT) 
o si  = ajuste(Y1_CT) (Segun X_CT) 

Es decir, el segundo ajuste lo hago en base a lo que me dió el primer ajsute
o en base al dato original?


Y1_TM = ajustePorTemp(X_TB) (segun TEMP)

"""



def ajuste_offset_temp(molino_id, temp, x, canal="Tormenta"):
    """
    toma
    molino_id (int o string no me acuerdo) : id del molino
    canal_tormenta (float) :
    canal_buena (float)    : dato respectivo

    les aplica el modelo de ajuste correspondiente

    """
    # x = canal_tormenta
    if is_between(33.8, temp, 69.0):
        if canal == "Tormenta":
            a, b, c, d, e = params_temp_tormenta_2.values()
        else:  # tiempo bueno
            a, b, c, d, e = params_temp_bueno_2.values()
        y = a * x**4 + b * x**3 + c * x**2 + d * x + e
    return y


def ajuste_tormenta_molino2(entrada_mv, x):
    """
    esto va a ser una implementación ad hoc
    entrada_mv (int) : mv medidos
    x (int)          : dato tiempo tormenta a ajustar
    """
    a = 1
    b = 1
    c = 0

    # primero los casos de grado 3
    # es una solucion medio probetona para minimizar codigo
    # esto es solo una prueba!!
    if is_between(2147.78, entrada_mv, 2442.30):
        a = 5.26e-02
        b = -2.15e02
        c = 2.55e05
        y = a * x**2 + b * x + c
        return y
    elif is_between(-2140.09, entrada_mv, -2437.63):
        a = 5.38e-02
        b = 2.19e02
        c = 2.56e05
        y = a * x**2 + b * x + c
        return y
    # hago un elif para los casos de grado 2
    # y pongo el return afuera
    elif is_between(0.93, entrada_mv, 193.55):
        a = 1.17e01
        b = 9.81e01
    elif is_between(-11.94, entrada_mv, -202.61):
        a = -1.18e01
        b = -2.80e01
    elif is_between(193.55, entrada_mv, 2147.78):
        a = 1.60e01
        b = -4.22e02
    elif is_between(-202.61, entrada_mv, -2140.09):
        a = -1.61e01
        b = -5.56e02
    else:
        # no aplico nada
        return x

    y = a * x + b
    return y


def ajuste_bueno_molino2(entrada_mv, x):
    """
    esto va a ser una implementación ad hoc
    entrada_mv (int) : mv medidos
    x (int)          : dato tiempo bueno a ajustar
    """
    a = 1
    b = 0
    if is_between(13.87, entrada_mv, 1983.51):
        a = 1.09e00
        b = 7.44e01
    elif is_between(-129.22, entrada_mv, -2066.32):
        a = -1.11e00
        b = -6.06e01
    else:
        return x
    y = a * x + b
    return y


def aplicar_ajustes_tormenta2(entrada_mv, temp, x):
    """ """
    y_con_temp = ajuste_offset_temp(molino_id=2, temp=temp, x=x, canal="Tormenta")
    y_final = ajuste_tormenta_molino2(entrada_mv=entrada_mv, x=y_con_temp)
    return y_final


def aplicar_ajustes_bueno2(entrada_mv, temp, x):
    """ """
    y_con_temp = ajuste_offset_temp(molino_id=2, temp=temp, x=x, canal="Bueno")
    y_final = ajuste_bueno_molino2(entrada_mv=entrada_mv, x=y_con_temp)
    return y_final


if __name__ == "__main__":
    pruebita = 100.0
    print(aplicar_ajustes_tormenta2(pruebita, 50.0, pruebita))
