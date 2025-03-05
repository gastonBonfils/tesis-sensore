import matplotlib.pyplot as plt
import matplotlib.dates as mdates
import numpy as np


from src.db.db_manager import getLastHours, onlyHora
# bloque encargado de generar graficos
from io import BytesIO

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

    minute_interval = 10
    if hours == 12:
        minute_interval = 60

    # pido los datos de las últimas horas
    datos = getLastHours(molino_id=molino, last_hours=hours)
    # Extraer datos
    fechas = [dato.fecha_medida for dato in datos]
    # tiempos = onlyHora(fechas)
    valores = [dato.tiempo_tormenta for dato in datos]

    # Crear buffers para imágenes, esto permite pasarla como return despues
    img1_buffer = BytesIO()

    # Crear primera imagen
    fig1, ax1 = plt.subplots(figsize=(14,5))
    ax1.plot(fechas, valores, label="Campo Tormenta", color='tab:red')
    ax1.xaxis.set_major_locator(mdates.MinuteLocator(interval=minute_interval))
    ax1.xaxis.set_major_formatter(mdates.DateFormatter('%H:%M'))
    ax1.set_xlabel("Hora")
    ax1.set_ylabel("Campo Tormenta")
    ax1.legend()
    ax1.grid(True)

    

    
    ax1.set_title(f"Gráfico de última/s {hours} horas")
    fig1.savefig(img1_buffer, format='png')
    plt.close(fig1)  # Cerrar la figura para liberar memoria



    return img1_buffer.getvalue()  # Devolver bytes

