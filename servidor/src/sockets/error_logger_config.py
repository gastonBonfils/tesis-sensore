import os
import logging
from logging.handlers import TimedRotatingFileHandler

# Crear carpeta de logs si no existe
log_dir = os.path.join(os.getcwd(), "src", "error_logs")
if not os.path.exists(log_dir):
    os.makedirs(log_dir)

# Crear handler con rotación diaria
log_handler = TimedRotatingFileHandler(
    filename=os.path.join(log_dir, "errores.log"),
    when="midnight",
    interval=1,
    # backupCount=7,  # (opcional) conserva últimos 7 logs
    encoding="utf-8",
)

# Formato de los mensajes
formatter = logging.Formatter(
    "%(levelname)s: %(asctime)s | %(message)s", datefmt="%Y-%m-%dT%H:%M:%S"
)
log_handler.setFormatter(formatter)

# Configurar logger único
error_logger = logging.getLogger("error_logger")
error_logger.setLevel(logging.DEBUG)  # solo registra errores y más graves

# Evitar handlers duplicados si ya fue configurado
if not error_logger.handlers:
    error_logger.addHandler(log_handler)
