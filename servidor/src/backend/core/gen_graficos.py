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


def graficoTempVsRpm(molino, hours=1):
    """
    Grafico de temperatura y rpm
    toma:
    molino (int) : id del molino
    hours  (int) : ultimas horas a graficar
    """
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

    fig.legend(loc="upper left", bbox_to_anchor=(0.15, 0.85))
    fig.savefig(img_buffer, format="png")
    plt.close(fig)  # Cerrar la figura para liberar memoria

    return img_buffer.getvalue()  # Devolver bytes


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
    molino         (int) :
    fecha_inicio   (datetime) :
    fecha_fin      (datetime) :
    ajustar        (bool)     :
    piso_descargas (int)      :
    titulo         (string)   :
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
    # si la fecha fin es menor a las al 20 de marzo, dia que los
    # datos viejos todavia no eran ajustado
    # ESTO ES UN RE HARDCODEO
    # CUANDO ESE DATO YA NO SEA RELEVANTE ENTONCES
    # ESTAS LINEAS HAY QUE ELIMINARLAS!!!!!!
    # Y DEJAR SOLO EL OTRO CASO
    if ajustar and fecha_fin < datetime.datetime(2025, 3, 20):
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
    # caso de ajustar, paso los datos ajustados
    elif ajustar:
        y_tiempo_tormenta = [dato.tiempo_tormenta_ajustado for dato in datos]
        y_tiempo_bueno = [dato.tiempo_bueno_ajustado for dato in datos]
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
    # ax1.set_xlabel("Tiempo [hh:mm]")

    time_delta = fecha_fin - fecha_inicio
    ax1.set_xlim(
        fecha_inicio,
        fecha_fin + time_delta*0.1,
    )
    
    if time_delta < datetime.timedelta(minutes=5):
        ax1.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M:%S"))
        ax1.set_xlabel("Tiempo [hh:mm:ss]")
    else:
        ax1.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
        ax1.set_xlabel("Tiempo [hh:mm]")

    # graficamos el campo tormenta (ax1)
    color1 = "tab:red"
    # label segun si es ajustado o no
    if ajustar:
        ax1.set_ylabel("Tiempo tormenta $[V/m]$", color=color1)
        ax1.set_ylim(-30000, 30000)

    else:
        # caso NO AJUSTE
        ax1.set_ylim(-3500, 3500)
        
        ax1.set_ylabel("Tiempo tormenta $[mV]$", color=color1)
    ax1.plot(x_fechas, y_tiempo_tormenta, color=color1, label="Tiempo Tormenta")
    ax1.tick_params(axis="y", labelcolor=color1)
    
    # graficamos tiempo bueno (ax2)
    color2 = "tab:blue"
    if ajustar:
        # caso hay ajuste (tiempo bueno)
        ax2.set_ylabel("Tiempo bueno $[V/m]$", color=color2)
        try:
            max_absoluto = abs(max(y_tiempo_bueno, key=abs))
        except:
            max_absoluto = 3000
        # le agrego 100 a cada lado
        max_absoluto += 100

        ax2.set_ylim(-max_absoluto, max_absoluto)
    else:
        ax2.set_ylim(-3500, 3500)
        ax2.set_ylabel("Tiempo bueno $[mV]$", color=color2)
    ax2.plot(x_fechas, y_tiempo_bueno, color=color2, label="Tiempo bueno")
    ax2.tick_params(axis="y", labelcolor=color2)

    # tomo el maximo en valor absoluto
    # el abs( ... ) es necesario porque sino lo toma negativo

    # este try es caso muy borde, actualizé la tabla quedaron datos null
    # en las columnas de ajustes, eso ya lo arreglé pero por las dudas queda


    # graficamos descarga (ax3)
    color3 = "tab:green"
    ax3.set_ylabel("Descargas", color=color3)
    ax3.plot(x_fechas, y_descargas, color=color3, label="Descargas")
    ax3.tick_params(axis="y", labelcolor=color3)

    ax3.set_ylim(piso_descargas, max(y_descargas))
    ax3.set_axis_off()

    # los dos valores esos son x e y
    # 0.15 es muy a la izq y 0.85 es no tan arriba
    fig.legend(loc="upper left", bbox_to_anchor=(0.15, 0.85))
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
    ajuste = "con ajuste" if ajustar else "sin ajuste"
    ultima = "Última hora" if horas == 1 else f"Últimas {horas} horas"
    titulo = f"{ultima} - Sensor {molino} {ajuste}"
    # .set_title(f"{ultima} - Sensor {molino}")

    return superGrafico(
        molino, fecha_inicio, fecha_fin, ajustar, piso_descargas=400, titulo=titulo
    )


def wrapper_graficoEntreHoras(
    molino, fecha_inicio, fecha_fin, ajustar=False, piso_descargas=400
):
    """
    wrapper para llamar a superGrafico para grafico entre fechas
    se va a permitir la opcion de ajustar en el front
    y de jugar con el piso de descargas
    """

    ajuste = "con ajuste" if ajustar else "sin ajuste"
    titulo = f"Entre {fecha_inicio.strftime('%Y-%m-%d %H:%M')} y {fecha_fin.strftime('%Y-%m-%d %H:%M')} - Sensor {molino}"
    titulo = f"{titulo} {ajuste}"
    # titulo = rango
    return superGrafico(
        molino, fecha_inicio, fecha_fin, ajustar, piso_descargas, titulo=titulo
    )
