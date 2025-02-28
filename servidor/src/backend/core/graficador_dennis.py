import sqlite3
import pandas as pd
import matplotlib.pyplot as plt
from datetime import datetime, timedelta
import time
import os

# Definir las funciones para las ecuaciones negativas
def canal_tormenta_negativo(x):
    return (6e-14 * x**6) + (3e-10 * x**5) + (4e-07 * x**4) + (0.0003 * x**3) + (0.1114 * x**2) - (0.249 * x + 275.03)

def canal_tiempo_bueno_negativo(x):
    return (2e-10 * x**4) + (1e-06 * x**3) + (0.002 * x**2) - (0.241 * x) + (20.582)

# Definir las funciones para las ecuaciones positivas
def canal_tormenta_positivo(x):
    return (5e-14 * x**6) - (2e-10 * x**5) + (3e-07 * x**4) - (0.0003 * x**3) + (0.0898 * x**2) + (1.9558 * x) + (192.89)

def canal_tiempo_bueno_positivo(x):
    return (3e-10 * x**4) - (1e-06 * x**3) + (0.0021 * x**2) + (0.0387 * x) - (6.5063)

# Separar y aplicar las ecuaciones
def aplicar_ecuaciones(columna, ecuacion_positiva, ecuacion_negativa):
    return columna.apply(lambda x: ecuacion_positiva(x) if x >= 0 else ecuacion_negativa(x))


# Definir la ruta base del directorio
ruta_base = '/home/lrsr2/Documentos/sensore-main/servidor/Logs'

# Función para obtener la ruta del archivo logServer.log en el directorio correspondiente a la fecha actual
def obtener_ruta_log():
    fecha_actual = datetime.now().strftime('%Y/%m/%d')
    ruta_directorio = os.path.join(ruta_base, fecha_actual)
    os.makedirs(ruta_directorio, exist_ok=True)
    return os.path.join(ruta_directorio, 'logServer.log')

# Función para obtener los registros de la última hora que contienen "Normal" y "b'02", y tienen exactamente 12 partes
def obtener_registros_ultima_hora():
    registros = []
    hora_actual = datetime.now()
    hora_hace_una_hora = hora_actual - timedelta(hours=1)
    archivo_log = obtener_ruta_log()
    
    if not os.path.exists(archivo_log):
        return registros
    
    with open(archivo_log, 'r') as file:
        lineas = file.readlines()
    
    for linea in lineas:
        try:
            # Dividir la línea por el separador " | "
            partes = linea.split(' | ')
            
            # Verificar que el registro contenga exactamente 12 partes
            if len(partes) == 13:
                # La fecha y hora están en la primera parte
                fecha_hora_str = partes[0]
                
                # Verificar si el registro contiene "Normal" en la tercera posición y "b'02" en la cuarta posición
                if partes[2].strip() == 'Normal': #and partes[3].strip() == 'RECV [115]: (b''02':
                    # Convertir la cadena a un objeto datetime
                    fecha_hora = datetime.strptime(fecha_hora_str, '%Y-%m-%dT%H:%M:%S')
                    
                    # Verificar si la fecha y hora están dentro de la última hora
                    if hora_hace_una_hora <= fecha_hora <= hora_actual:
                        registros.append(linea)
        except Exception as e:
            # Ignorar líneas que no cumplan con el formato esperado
            print(f"Error procesando línea: {linea}, Error: {e}")
            continue
    
    return registros

# Variable para guardar los registros de la última hora
salida = obtener_registros_ultima_hora()
ultimo_procesado = datetime.now()

# Configurar modo interactivo 
plt.ion() 
fig, ax1 = plt.subplots(figsize=(12, 5))

# Inicializar las líneas de las curvas
ax2 = ax1.twinx()
ax3 = ax1.twinx()

color1 = 'tab:red'
ax1.set_xlabel('Tiempo [d hh:mm]')
ax1.set_ylabel('Campo Tormenta', color=color1)
line1, =ax1.plot([], [], color=color1, label='Campo Tormenta')
ax1.tick_params(axis='y', labelcolor=color1)
ax1.set_ylim(0,2000)
ax1.set_title('Molino 2') #A esto hay que automatizarlo con la lectura del parametro b'02

color2 = 'tab:blue'
ax2.set_ylabel('Tiempo Bueno', color=color2)
line2, =ax2.plot([], [], color=color2, label='Tiempo Bueno')
ax2.tick_params(axis='y', labelcolor=color2)
ax2.set_ylim(0,2000)

color3 = 'tab:green'
ax3.set_ylabel('Descarga', color=color3)
line3, =ax3.plot([], [], color=color3, label='Descargas')
ax3.tick_params(axis='y', labelcolor=color3)
ax3.set_ylim(44,200)
ax3.set_axis_off()

# Leyendas fijas en la parte superior fuera del gráfico
fig.tight_layout()
fig.legend(loc='upper center', ncol=3, bbox_to_anchor=(0.5, 0.93))


while True:
    time.sleep(10)  # Esperar 10 segundos
    print('Empece')
    hora_actual = datetime.now()
    archivo_log = obtener_ruta_log()  # Actualizar la ruta del archivo logServer.log
    
    if not os.path.exists(archivo_log):
        continue
    
    with open(archivo_log, 'r') as file:
        lineas = file.readlines()
        
    for linea in lineas:
        try:
            # Dividir la línea por el separador " | "
            partes = linea.split(' | ')
            
            # Verificar que el registro contenga exactamente 12 partes
            if len(partes) == 13:
                # La fecha y hora están en la primera parte
                fecha_hora_str = partes[0]
                
                # Verificar si el registro contiene "Normal" en la tercera posición y "b'02" en la cuarta posición
                if partes[2].strip() == 'Normal': #and partes[3].strip() == 'RECV [115]: (b''02':
                    # Convertir la cadena a un objeto datetime
                    fecha_hora = datetime.strptime(fecha_hora_str, '%Y-%m-%dT%H:%M:%S')
                    #print(fecha_hora)
                    # Verificar si el registro es nuevo
                    if fecha_hora > ultimo_procesado:
                        salida.append(linea)
                        
        except Exception as e:
            # Ignorar líneas que no cumplan con el formato esperado
            print(f"Error procesando línea: {linea}, Error: {e}")
            continue
    
    ultimo_procesado = hora_actual
    
    # Eliminar registros que ya no están en la última hora
    salida = [linea for linea in salida if datetime.strptime(linea.split(' | ')[0], '%Y-%m-%dT%H:%M:%S') > hora_actual - timedelta(hours=1)]
    #print(salida)
    # Recoger datos para graficar
    tiempos = []
    valores_parte5 = []
    valores_parte6 = []
    valores_parte7 = []
    
    for registro in salida:
        partes = registro.split(' | ')
        try:
            tiempos.append(datetime.strptime(partes[0], '%Y-%m-%dT%H:%M:%S'))
            valores_parte5.append(float(partes[5].strip()))
            valores_parte6.append(float(partes[6].strip()))
            valores_parte7.append(float(partes[7].strip()))
        except ValueError as e:
            print(f"Error al convertir los valores: {registro}, Error: {e}")
            continue
    
    # Actualizar el grafico 
    # Actualizar los datos de las curvas
    line1.set_data(tiempos, valores_parte5)
    line2.set_data(tiempos, valores_parte6)
    line3.set_data(tiempos, valores_parte7)

    ax1.set_xlim(min(tiempos), max(tiempos)+timedelta(hours=0.1)) 
    ax1.set_ylim(0, 2000) 
    ax2.set_ylim(0, 2000)
    ax3.set_ylim(44,200)
    #ax3.set_axis_off()

    plt.draw() 
    plt.pause(0.1)

    # #print(archivo_log)
    print('termine')


    
    




#print(text)    


# while(True):
#     time.sleep(20) #Espero 10 segundos

#     # Conectar a la base de datos SQLite
#     conn = sqlite3.connect('mi_base_de_datos.db')

#     # Calcular el tiempo actual y el límite de las últimas 12 horas
#     hace_12_horas = datetime.now() - timedelta(hours=12)

#     # Convertir el límite a formato de cadena compatible con SQL (formato 'YYYY-MM-DD HH:MM:SS')
#     limite_fecha = hace_12_horas.strftime('%Y-%m-%d %H:%M:%S')

#     # Consultar los registros de las últimas 12 horas
#     consulta = f'''
#     SELECT * FROM datos_tormenta
#     WHERE fecha_hora >= "{limite_fecha}"
#     '''

#     # Ejecutar la consulta y cargar los resultados en un DataFrame de Pandas
#     df = pd.read_sql_query(consulta, conn)
    
#     # Cerrar la conexión
#     conn.close()

#     # Conversion de objet a datetime
#     df['fecha_hora'] = pd.to_datetime(df['fecha_hora'], format='%Y-%m-%d %H:%M:%S') 
#     data_filtrada=df.copy() #Creo copia del dataframe por las dudas para no tocar el original

#     # Crear la figura y los ejes
#     fig, ax = plt.subplots(figsize=(10, 6))

#     # Trazar los datos en los ejes
#     ax.plot(data_filtrada['fecha_hora'], data_filtrada['campo_bueno'], label="Campo Bueno (y1)", marker='o')
#     ax.plot(data_filtrada['fecha_hora'], data_filtrada['campo_tormenta'], label="Campo Tormenta (y2)", marker='x')

#     # Configurar la gráfica
#     ax.set_title("Campo Bueno y Campo Tormenta vs Tiempo")
#     ax.set_xlabel("Tiempo")
#     ax.set_ylabel("Valores")
#     ax.legend()
#     ax.grid(True)

#     plt.savefig("fig_1.png", dpi=300)  # Cambia el nombre y DPI si es necesario

#     # Aplicar las ecuaciones a las columnas
#     data_filtrada['campo_bueno_transformado'] = aplicar_ecuaciones(data_filtrada['campo_bueno'], canal_tiempo_bueno_positivo, canal_tiempo_bueno_negativo)
#     data_filtrada['campo_tormenta_transformado'] = aplicar_ecuaciones(data_filtrada['campo_tormenta'], canal_tormenta_positivo, canal_tormenta_negativo)

#     # Graficar las columnas transformadas
#     fig2, ax2 = plt.subplots(figsize=(10, 6))
#     ax2.plot(data_filtrada['campo_bueno'], data_filtrada['campo_bueno_transformado'], label='Campo Bueno Transformado', marker='o')
#     ax2.plot(data_filtrada['campo_tormenta'], data_filtrada['campo_tormenta_transformado'], label='Campo Tormenta Transformado', marker='s')

#     # Configurar etiquetas y leyenda
#     ax2.set_title('E/mv', fontsize=16)
#     ax2.set_xlabel('mv', fontsize=14)
#     ax2.set_ylabel('Valor Transformado', fontsize=14)
#     ax2.legend(fontsize=12)
#     ax2.grid(True)

#     plt.savefig("fig_2.png", dpi=300)  # Cambia el nombre y DPI si es necesario

#     print("Actualizado")
