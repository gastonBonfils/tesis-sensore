from io import BytesIO
import datetime

import matplotlib.pyplot as plt
import matplotlib.dates as mdates


from src.db.db_manager import getLastHours, onlyHora, getEntreHoras
from src.backend.core.offsets_json import (
    aplicar_ambos_ajustes_tiempo_bueno,
    aplicar_ambos_ajustes_tormenta,
)

# from src.backend.core.offsets_json import

# bloque encargado de generar graficos

"""
Este archivo de código en el futuro capaz no exista porque los graficos
se haran en el frontend


"""


def graficoNHoras(molino, hours=12):
    """
    Genera el gráfico de las últimas hours
    Toma:
        molino (int) : id del molino a graficar
        hours  (int) : horas a tener en cuenta para el grafico, defaultea a 12
    devuelve:
        img1_buffer (bytes?) : gráfico como imagen

    Devuelve las imagenes en Bytes para poder ser enviadas por la API!!!!
    """

    # pido los datos de las últimas horas
    datos = getLastHours(molino_id=molino, last_hours=hours)
    # Extraer datos
    x_fechas = [dato.fecha_medida for dato in datos]

    y_tiempo_tormenta = [dato.tiempo_tormenta for dato in datos]
    y_tiempo_bueno = [dato.tiempo_bueno for dato in datos]
    y_descargas = [dato.canal_descarga for dato in datos]

    # Crear buffers para imágenes, esto permite pasarla como return despues
    img1_buffer = BytesIO()

    # Crear imagen, ax1 es campo tormenta
    fig, ax1 = plt.subplots(figsize=(14, 5))
    ax1.set_title(f"Molino {molino}")
    # ax2 es tiempo bueno
    ax2 = ax1.twinx()
    # ax3 es descarga
    ax3 = ax1.twinx()

    # Seteamos al eje x como el tiempo
    ax1.set_xlabel("Tiempo [hh:mm]")

    ax1.set_xlim(
        datetime.datetime.now() - (datetime.timedelta(hours=hours)),
        datetime.datetime.now() + datetime.timedelta(hours=hours * 0.05),
    )
    ax1.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    # graficamos el campo tormenta (ax1)
    color1 = "tab:red"
    ax1.set_ylabel("Tiempo tormenta $[V/m]$", color=color1)
    ax1.plot(x_fechas, y_tiempo_tormenta, color=color1, label="Tiempo Tormenta")
    ax1.tick_params(axis="y", labelcolor=color1)
    # ax1.set_ylim(-2000, 2000) # comentar para dejar el grafico suelto

    # graficamos tiempo bueno (ax2)
    color2 = "tab:blue"
    ax2.set_ylabel("Tiempo bueno $[V/m]$", color=color2)
    ax2.plot(x_fechas, y_tiempo_bueno, color=color2, label="Tiempo bueno")
    ax2.tick_params(axis="y", labelcolor=color2)
    # ax2.set_ylim(-4000, 4000) # comentar para dejar el grafico suelto

    # graficamos descarga (ax3)
    color3 = "tab:green"
    ax3.set_ylabel("Descargas", color=color3)
    ax3.plot(x_fechas, y_descargas, color=color3, label="Descargas")
    ax3.tick_params(axis="y", labelcolor=color3)
    ax3.set_ylim(400, 800)
    ax3.set_axis_off()

    fig.legend()
    ultima = "Última hora" if hours == 1 else f"Últimas {hours} horas"
    ax1.set_title(f"{ultima} - Sensor {molino}")
    fig.savefig(img1_buffer, format="png")
    plt.close(fig)  # Cerrar la figura para liberar memoria

    return img1_buffer.getvalue()  # Devolver bytes


def graficoTempVsRpm(molino, hours=1):
    datos = getLastHours(molino_id=molino, last_hours=hours)
    if len(datos) == 0:
        return None

    x_fechas = [dato.fecha_medida for dato in datos]
    y_temp = [dato.temp_interna for dato in datos]
    y_rpm = [dato.rpm for dato in datos]

    # Crear buffers para imágenes, esto permite pasarla como return despues
    img_buffer = BytesIO()

    # Crear imagen
    fig, ax = plt.subplots(figsize=(10, 5))
    ax.set_title(f"Temperatura y RPM - Sensor {molino}")

    # Seteamos al eje x como el tiempo
    ax.set_xlabel("Tiempo [hh:mm]")
    ax.set_xlim(
        datetime.datetime.now() - datetime.timedelta(hours=hours),
        datetime.datetime.now(),
    )

    ax.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))

    # Graficamos la temperatura (ax)
    color1 = "darkred"
    ax.set_ylabel("Temperatura [°C]", color=color1)
    ax.plot(x_fechas, y_temp, color=color1, label="Temperatura")
    ax.tick_params(axis="y", labelcolor=color1)
    ax.set_ylim(10, 80)

    # Crear un segundo eje y para las RPM
    ax2 = ax.twinx()
    color2 = "black"
    ax2.set_ylabel("RPM", color=color2)
    ax2.plot(x_fechas, y_rpm, color=color2, label="RPM")
    ax2.tick_params(axis="y", labelcolor=color2)
    ax2.set_ylim(0, 4000)

    fig.legend(loc="upper right")
    fig.savefig(img_buffer, format="png")
    plt.close(fig)  # Cerrar la figura para liberar memoria

    return img_buffer.getvalue()  # Devolver bytes


def graficoAjustado(molino, hora_inicio, hora_fin):
    # pido los datos de las últimas horas
    datos = getEntreHoras(
        molino_id=molino, hora_inicio=hora_inicio, hora_final=hora_fin
    )

    # caso que no haya datos i.e. el rango sea vacío
    if len(datos) == 0:
        # Crear una imagen que diga "No hay datos"
        fig, ax = plt.subplots(figsize=(10, 5))
        ax.text(
            0.5,
            0.5,
            "No se encontraon datos en ese rango",
            fontsize=20,
            ha="center",
            va="center",
        )
        ax.axis("off")

        # Guardar la imagen en un buffer
        img_buffer = BytesIO()
        fig.savefig(img_buffer, format="png")
        plt.close(fig)  # Cerrar la figura para liberar memoria

        return img_buffer.getvalue()  # Devolver bytes
    # Extraer datos
    x_fechas = [dato.fecha_medida for dato in datos]

    y_tiempo_tormenta = [
        aplicar_ambos_ajustes_tormenta(
            dato.tiempo_tormenta,
            dato.temp_interna,
            molino,
        )
        for dato in datos
    ]
    y_tiempo_bueno = [
        aplicar_ambos_ajustes_tiempo_bueno(
            dato.tiempo_bueno,
            dato.temp_interna,
            molino,
        )
        for dato in datos
    ]
    y_descargas = [dato.canal_descarga for dato in datos]

    # Crear buffers para imágenes, esto permite pasarla como return despues
    img1_buffer = BytesIO()

    # Crear imagen, ax1 es campo tormenta
    fig, ax1 = plt.subplots(figsize=(14, 5))
    ax1.set_title(f"Molino {molino}")
    # ax2 es tiempo bueno
    ax2 = ax1.twinx()
    # ax3 es descarga
    ax3 = ax1.twinx()

    # Seteamos al eje x como el tiempo
    ax1.set_xlabel("Tiempo [hh:mm]")

    ax1.set_xlim(
        hora_inicio,
        hora_fin,
    )
    ax1.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    # graficamos el campo tormenta (ax1)
    color1 = "tab:red"
    ax1.set_ylabel("Tiempo tormenta $[V/m]$", color=color1)
    ax1.plot(x_fechas, y_tiempo_tormenta, color=color1, label="Tiempo Tormenta")
    ax1.tick_params(axis="y", labelcolor=color1)
    # ax1.set_ylim(-2000, 2000)

    # graficamos TIEMP BUENO (ax2)
    color2 = "tab:blue"
    ax2.set_ylabel("Tiempo bueno $[V/m]$", color=color2)
    ax2.plot(x_fechas, y_tiempo_bueno, color=color2, label="Tiempo bueno")
    ax2.tick_params(axis="y", labelcolor=color2)
    # ax2.set_ylim(-4000, 4000)

    # graficamos descarga (ax3)
    color3 = "tab:green"
    ax3.set_ylabel("Descargas", color=color3)
    ax3.plot(x_fechas, y_descargas, color=color3, label="Descargas")
    ax3.tick_params(axis="y", labelcolor=color3)

    # bloque try except por si la lista es vacia
    try:
        ax3.set_ylim(100, max(y_descargas))
    except:
        ax3.set_ylim(100, 1000)

    ax3.set_axis_off()

    fig.legend()
    ax1.set_title(f"Entre {hora_inicio} a {hora_fin} - Sensor {molino}")
    fig.savefig(img1_buffer, format="png")
    plt.close(fig)  # Cerrar la figura para liberar memoria

    return img1_buffer.getvalue()  # Devolver bytes


def graficoAjutadoUltimasHoras(molino, hours=1):
    """
    wrapper para la funcion de gráfico ajustado
    """
    hora_inicio = datetime.datetime.now() - datetime.timedelta(hours=hours)
    hora_fin = datetime.datetime.now()
    return graficoAjustado(molino, hora_inicio, hora_fin)


def superGrafico(
    molino,
    fecha_inicio,
    fecha_fin,
    ajustar=False,
    piso_descargas=400,
    titulo="grafico",
):
    """
    Función encargada de hacer todos los gráficos de tormenta y tiempo bueno

    toma:
    molino (int) :
    fecha_inicio (datetime) :
    fecha_fin    (datetime) :
    ajustar      (bool)     :
    """
    # pido los datos en el rango de fechas
    datos = getEntreHoras(
        molino_id=molino, hora_inicio=fecha_inicio, hora_final=fecha_fin
    )  # deberia cambiar su nombre en la funcion estas

    # Caso que los datos sean vacíos, puede ser rango nulo
    # o simeplemente no hay datos
    if len(datos) == 0:
        # Crear una imagen que diga "No hay datos"
        fig, ax = plt.subplots(figsize=(10, 5))
        ax.text(
            0.5,
            0.5,
            "No se encontraron datos en ese rango",
            fontsize=20,
            ha="center",
            va="center",
        )
        ax.axis("off")

        # Guardar la imagen en un buffer
        img_buffer = BytesIO()
        fig.savefig(img_buffer, format="png")
        plt.close(fig)  # Cerrar la figura para liberar memoria

        return img_buffer.getvalue()  # Devolver bytes

    # Caso que hay datos
    # Extraer datos
    # Obtengo las fechas que se graficaran sobre el eje x
    x_fechas = [dato.fecha_medida for dato in datos]

    y_tiempo_tormenta = []
    y_tiempo_bueno = []

    # Caso que se llame a la flag ajustar
    if ajustar:
        # esta flag existe por los datos viejos que no tienen ajuste
        # al momento de escribir esto (20/03 12:30) a los datos del
        # molino 2 se le esta aplicando ajuste
        y_tiempo_tormenta = [
            aplicar_ambos_ajustes_tormenta(
                dato.tiempo_tormenta,
                dato.temp_interna,
                molino,
            )
            for dato in datos
        ]
        y_tiempo_bueno = [
            aplicar_ambos_ajustes_tiempo_bueno(
                dato.tiempo_bueno,
                dato.temp_interna,
                molino,
            )
            for dato in datos
        ]
    else:
        # caso donde no se pide ajustar i.e. los datos ya estan ajustados
        # en la db
        y_tiempo_tormenta = [dato.tiempo_tormenta for dato in datos]
        y_tiempo_bueno = [dato.tiempo_bueno for dato in datos]

    y_descargas = [dato.canal_descarga for dato in datos]

    # Crear buffers para imágenes, esto permite pasarla como return despues
    img1_buffer = BytesIO()

    # Crear imagen, ax1 es campo tormenta
    fig, ax1 = plt.subplots(figsize=(14, 5))
    ax1.set_title(f"Molino {molino}")
    # ax2 es tiempo bueno
    ax2 = ax1.twinx()
    # ax3 es descarga
    ax3 = ax1.twinx()

    # Seteamos al eje x como el tiempo
    ax1.set_xlabel("Tiempo [hh:mm]")

    ax1.set_xlim(
        fecha_inicio,
        fecha_fin,
    )
    ax1.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    # graficamos el campo tormenta (ax1)
    color1 = "tab:red"
    ax1.set_ylabel("Tiempo tormenta $[V/m]$", color=color1)
    ax1.plot(x_fechas, y_tiempo_tormenta, color=color1, label="Tiempo Tormenta")
    ax1.tick_params(axis="y", labelcolor=color1)
    ax1.set_ylim(-30000, 30000)

    # graficamos tiempo bueno (ax2)
    color2 = "tab:blue"
    ax2.set_ylabel("Tiempo bueno $[V/m]$", color=color2)
    ax2.plot(x_fechas, y_tiempo_bueno, color=color2, label="Tiempo bueno")
    ax2.tick_params(axis="y", labelcolor=color2)
    maximo_pos = max(y_tiempo_bueno)
    minimo_neg = min(y_tiempo_bueno)
    max_absoluto = max(abs(maximo_pos), abs(minimo_neg))
    
    ax2.set_ylim(-max_absoluto, max_absoluto)

    # graficamos descarga (ax3)
    color3 = "tab:green"
    ax3.set_ylabel("Descargas", color=color3)
    ax3.plot(x_fechas, y_descargas, color=color3, label="Descargas")
    ax3.tick_params(axis="y", labelcolor=color3)

    ax3.set_ylim(piso_descargas, max(y_descargas))
    ax3.set_axis_off()

    # ax1.legend(loc="upper right")
    # ax2.legend(loc="upper right")
    # ax3.legend(loc="upper right")

    ax1.set_title(titulo)
    fig.savefig(img1_buffer, format="png")
    plt.close(fig)  # Cerrar la figura para liberar memoria

    return img1_buffer.getvalue()  # Devolver bytes


def wrapper_graficoNHoras(molino, horas=1, ajustar=False):
    """
    wrapper para llamar a supergrafico
    """
    fecha_inicio = datetime.datetime.now() - datetime.timedelta(hours=horas)
    fecha_fin = datetime.datetime.now()
    ultima = "Última hora" if horas == 1 else f"Últimas {horas} horas"
    titulo = f"{ultima} - Sensor {molino}"
    # .set_title(f"{ultima} - Sensor {molino}")

    return superGrafico(
        molino, fecha_inicio, fecha_fin, ajustar, piso_descargas=400, titulo=titulo
    )


"""
PENDIENTE:
- wrapper para grafico ente horas
- endpoint para decidir si ajustar grafico o no
"""
