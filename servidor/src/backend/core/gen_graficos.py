from io import BytesIO
import datetime

import matplotlib.pyplot as plt
import matplotlib.dates as mdates


from src.db.db_manager import getLastHours, onlyHora
from src.backend.core.offset import (
    # offset_temp,
    # ajuste_bueno_molino2,
    # ajuste_tormenta_molino2,
    aplicar_ajustes_bueno2,
    aplicar_ajustes_tormenta2,
)

# bloque encargado de generar graficos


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

    # NO SE ESTA USANDO
    minute_interval = 10
    if hours == 12:
        minute_interval = 60

    # pido los datos de las últimas horas
    datos = getLastHours(molino_id=molino, last_hours=hours)
    # Extraer datos
    x_fechas = [dato.fecha_medida for dato in datos]
    # tiempos = onlyHora(fechas)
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
    # ax1.xaxis.set_major_locator(mdates.MinuteLocator(interval=minute_interval))
    # ax1.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    # el limite va de hace
    ax1.set_xlim(
        datetime.datetime.now() - (datetime.timedelta(hours=hours)),
        datetime.datetime.now() + datetime.timedelta(hours=hours * 0.05),
    )
    ax1.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    # graficamos el campo tormenta (ax1)
    color1 = "tab:red"
    ax1.set_ylabel("Tiempo tormenta", color=color1)
    ax1.plot(x_fechas, y_tiempo_tormenta, color=color1, label="Tiempo Tormenta")
    ax1.tick_params(axis="y", labelcolor=color1)
    ax1.set_ylim(-2000, 2000)

    # graficamos campo tormenta (ax2)
    color2 = "tab:blue"
    ax2.set_ylabel("Tiempo bueno", color=color2)
    ax2.plot(x_fechas, y_tiempo_bueno, color=color2, label="Tiempo bueno")
    ax2.tick_params(axis="y", labelcolor=color2)
    ax2.set_ylim(-4000, 4000)

    # graficamos descarga (ax3)
    color3 = "tab:green"
    ax3.set_ylabel("Descargas", color=color3)
    ax3.plot(x_fechas, y_descargas, color=color3, label="Descargas")
    ax3.tick_params(axis="y", labelcolor=color3)
    ax3.set_ylim(100, 800)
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
    color1 = "tab:red"
    ax.set_ylabel("Temperatura [°C]", color=color1)
    ax.plot(x_fechas, y_temp, color=color1, label="Temperatura")
    ax.tick_params(axis="y", labelcolor=color1)
    ax.set_ylim(min(y_temp) - 5, max(y_temp) + 5)

    # Crear un segundo eje y para las RPM
    ax2 = ax.twinx()
    color2 = "tab:blue"
    ax2.set_ylabel("RPM", color=color2)
    ax2.plot(x_fechas, y_rpm, color=color2, label="RPM")
    ax2.tick_params(axis="y", labelcolor=color2)
    ax2.set_ylim(min(y_rpm) - 100, max(y_rpm) + 100)

    fig.legend(loc="upper right")
    fig.savefig(img_buffer, format="png")
    plt.close(fig)  # Cerrar la figura para liberar memoria

    return img_buffer.getvalue()  # Devolver bytes


def graficoAjustado(molino, hours=1):
    """
    Genera el gráfico de las últimas hours AJUSTADO
    Toma:
        molino (int) : id del molino a graficar
        hours  (int) : horas a tener en cuenta para el grafico, defaultea a 12
    devuelve:
        img1_buffer (bytes?) : gráfico como imagen

    """

    # pido los datos de las últimas horas
    datos = getLastHours(molino_id=molino, last_hours=hours)
    # Extraer datos
    x_fechas = [dato.fecha_medida for dato in datos]

    # tormeta_sin_ajuste = [dato.tiempo_tormenta for dato in datos]
    y_tormenta_ajustado = [
        aplicar_ajustes_tormenta2(
            temp=dato.temp_interna, x=dato.tiempo_tormenta
        )
        for dato in datos
    ]

    # y_tiempo_bueno = [dato.tiempo_bueno for dato in datos]
    y_bueno_ajustado = [
        aplicar_ajustes_bueno2(
            temp=dato.temp_interna, x=dato.tiempo_bueno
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
    # ax1.xaxis.set_major_locator(mdates.MinuteLocator(interval=minute_interval))
    # ax1.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    # el limite va de hace
    ax1.set_xlim(
        datetime.datetime.now() - (datetime.timedelta(hours=hours)),
        datetime.datetime.now() + datetime.timedelta(hours=hours * 0.05),
    )
    ax1.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    # graficamos el campo tormenta (ax1)
    # color1 = "tab:red"
    # ax1.set_ylabel("Tiempo tormenta", color=color1)
    # ax1.plot(x_fechas, y_tormenta_ajustado, color=color1, label="Tiempo Tormenta")
    # ax1.tick_params(axis="y", labelcolor=color1)
    # ax1.set_ylim(-2000, 2000)

    # graficamos campo tormenta (ax2)
    color2 = "tab:blue"
    ax2.set_ylabel("Tiempo bueno", color=color2)
    ax2.plot(x_fechas, y_bueno_ajustado, color=color2, label="Tiempo bueno")
    ax2.tick_params(axis="y", labelcolor=color2)
    # ax2.ticklabel_format(useOffset=False)

    # ax2.set_ylim(-4000, 4000)

    # graficamos descarga (ax3)
    color3 = "tab:green"
    ax3.set_ylabel("Descargas", color=color3)
    ax3.plot(x_fechas, y_descargas, color=color3, label="Descargas")
    ax3.tick_params(axis="y", labelcolor=color3)
    ax3.set_ylim(100, 800)
    ax3.set_axis_off()

    # fig.legend()
    ultima = "Última hora" if hours == 1 else f"Últimas {hours} horas"
    ax1.set_title(f"{ultima} - Sensor {molino} CON AJUSTE EN V/m")
    fig.savefig(img1_buffer, format="png")
    plt.close(fig)  # Cerrar la figura para liberar memoria

    return img1_buffer.getvalue()  # Devolver bytes
