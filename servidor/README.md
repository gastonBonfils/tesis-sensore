# Server V3.0

## CAMBIOS PARA PROXIMA SESION
Al conectar muchos clientes, se saturan las conexiones al mysql lo cual hace que 
explote todo.  
Una posible solución sería diseñar una clase la cual sea compartida por cada 
proceso que maneja al cliente. De manera tal que solo haya una conexión (creo).

## Inicializar base de datos
Primero instalar mysql [(ubuntu/mint/debian)](https://ubuntu.com/server/docs/install-and-configure-a-mysql-server)
```bash
sudo apt install mysql-server
```

Configurar usuarios de mysql https://www.digitalocean.com/community/tutorials/how-to-install-mysql-on-ubuntu-20-04





## Como correr
### Local

SI YA HICISTE LO DE ABAJO

```
source .venv/bin/activate
python3 src/main.py
```


Para este caso utilizamos entornos virtuales

En caso que no tengas venv en tu máquina podes instalarla con: (ubuntu/mint/debian)
```
sudo apt install python3-virtualenv python3-venv
```

Crear entorno virtual
```
python3 -m venv .venv
```

Activar entorno virtual
```
source .venv/bin/activate
```

Instalar dependencias
```
pip install -r servidor/configs/requirements.txt
```


Correr código
```
python3 src/main.py
```


### Docker
Primero instalar docker en caso que no lo tengas (agregar link)

Parado desde la carpeta servidor correr
```bash
sudo docker build -t sensore-servidor -f "configs/Dockerfile" .
```

<!-- > El sudo depende de la config de cada uno -->
Podemos ver si tenemos la imagen correctamente descargada haciendo
```
sudo docker images
```


Correr docker
```
sudo docker run -d -p 45000:45000 sensore-servidor 
```



## Estrucutura de archivos
Estructura de archivos sugerida 
```mi_proyecto/
├── src/                    # 📌 Código fuente principal
│   ├── __init__.py         # Hace que `src` sea un paquete importable
│   ├── server.py           # 🔥 Punto de entrada del servidor
│   ├── socket_handler.py   # 📡 Lógica de conexión por sockets
│   ├── db/                 # 📂 Módulo para la base de datos
│   │   ├── __init__.py
│   │   ├── models.py       # 📄 Definición de tablas (SQLAlchemy u otro ORM)
│   │   ├── database.py     # 🔌 Configuración y conexión a la base de datos
│   ├── data_interface.py   # 🔄 Lógica de negocio / manejo de datos
│   ├── config.py           # ⚙️ Configuración global (puertos, DB, etc.)
│   ├── utils.py            # 🔧 Funciones auxiliares
│
├── tests/                  # 📂 Pruebas unitarias y de integración
│   ├── __init__.py
│   ├── test_socket.py      # 🧪 Pruebas para la conexión por sockets
│   ├── test_database.py    # 🧪 Pruebas para la base de datos
│   ├── test_data.py        # 🧪 Pruebas para la lógica de negocio
│
├── .venv/                  # 🐍 Entorno virtual (si usas virtualenv)
├── requirements.txt        # 📌 Dependencias del proyecto (pip freeze > requirements.txt)
├── README.md               # 📖 Descripción del proyecto
├── .gitignore              # 🚫 Archivos a ignorar en Git
```


### "Bitacora"
La base de datos fue creada desde dbeaver. No existe código para "crear la base de datos" (si para crear las tablas pero es una sola linea).  
Esto no debería ser un problema excepto en el momento que se deba crear otra base de datos.  