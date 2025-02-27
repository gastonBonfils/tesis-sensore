import matplotlib.pyplot as plt
import numpy as np

from src.db.db_manager import getLastHours
# bloque encargado de generar graficos
from io import BytesIO

def graficoNHoras(hours=12):
    """
    Devuelve las imagenes en Bytes para poder ser enviadas por la API!!!!
    """
    # Crear datos
    x = np.linspace(0, 10, 100)
    y1 = np.sin(x)

    # Crear buffers para imágenes
    img1_buffer = BytesIO()

    # Crear primera imagen
    fig1, ax1 = plt.subplots()
    ax1.plot(x, y1, label="Seno")
    ax1.legend()
    ax1.set_title("Gráfico de Seno")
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

