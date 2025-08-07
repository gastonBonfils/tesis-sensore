# src/logger.py
import os
import logging
from logging.handlers import TimedRotatingFileHandler

# Crear carpeta de logs
log_dir = os.path.join(os.getcwd(), "src", "logs")
if not os.path.exists(log_dir):
    os.makedirs(log_dir)

# Handler de archivo rotativo
log_handler = TimedRotatingFileHandler(
    filename=os.path.join(log_dir, "socket_logger.log"),
    when="midnight",
    interval=1,
    encoding="utf-8",
)

# Formato del log
formatter = logging.Formatter(
    "%(levelname)s: %(asctime)s | %(message)s", datefmt="%Y-%m-%dT%H:%M:%S"
)
log_handler.setFormatter(formatter)

# Handler consola
console_handler = logging.StreamHandler()
console_handler.setLevel(logging.INFO)
console_handler.setFormatter(formatter)

# Configurar el logger principal
logger = logging.getLogger("socket_logger")
logger.setLevel(logging.DEBUG)
logger.addHandler(log_handler)
logger.addHandler(console_handler)

# Evitar logs duplicados si se importa en varios archivos
logger.propagate = False
