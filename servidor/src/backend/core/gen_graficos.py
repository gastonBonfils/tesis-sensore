import matplotlib.pyplot as plt
import numpy as np

from src.db.db_manager import getLastHours, onlyHora
# bloque encargado de generar graficos
from io import BytesIO

def graficoNHoras(molino, hours=12):
    """
    Devuelve las imagenes en Bytes para poder ser enviadas por la API!!!!
    """

    datos = getLastHours(molino_id=molino, last_hours=hours)
    # Extraer datos
    fechas = [dato.fecha_medida for dato in datos]
    horas = onlyHora(fechas)
    valores = [dato.temp_interna for dato in datos]

    # Convertir horas a formato numérico si es necesario
    x = np.array(horas)
    y1 = np.array(valores)
    # Crear datos

    # x = np.linspace(0, 10, 100)
    # y1 = np.cos(x)
    # if hours == 1:
    #     y1 = np.sin(x)
    # Configurar el formato del eje x para mostrar cada 30 minutos
    # ax1.xaxis.set_major_locator(plt.MaxNLocator(nbins=hours * 2))

    # Crear buffers para imágenes
    img1_buffer = BytesIO()

    # Crear primera imagen
    fig1, ax1 = plt.subplots()
    ax1.plot(x, y1, label=f"DATO")
    ax1.legend()
    ax1.set_title(f"Gráfico de última/s {hours} horas")
    fig1.savefig(img1_buffer, format='png')
    plt.close(fig1)  # Cerrar la figura para liberar memoria



    return img1_buffer.getvalue()  # Devolver bytes

def grafico1Hora():
    """
    Devuelve las imagenes en Bytes para poder ser enviadas por la API!!!!
    """
    # Crear datos
    x = np.linspace(0, 10, 100)

    y2 = np.cos(x)

    # Crear buffers para imágenes

    img2_buffer = BytesIO()

    # Crear primera imagen
    # Crear segunda imagen
    fig2, ax2 = plt.subplots()
    ax2.plot(x, y2, label="Coseno", color='red')
    ax2.legend()
    ax2.set_title("Gráfico de Coseno")
    fig2.savefig(img2_buffer, format='png')
    plt.close(fig2)

    return  img2_buffer.getvalue()  # Devolver bytes

