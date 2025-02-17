# Server V3.0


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
├── .gitignore              # 🚫 Archivos a ignorar en Git```