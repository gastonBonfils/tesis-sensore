from sqlalchemy import create_engine
from dotenv import load_dotenv
import os
from sqlalchemy.orm import sessionmaker, declarative_base, scoped_session

"""
Este archivo se encarga de inicializar la conexión y la session con la db
El archivo .env es un archivo exclusivo por computadora. Sirve para mantener
los datos de manera secreta. 
Se encuentra en la misma carpeta que db (no es del todo correcto eso).  

Al importar este archivo se puede obtener la Base
"""


# Load environment variables from .env file
load_dotenv()

# Obtener los datos del .env
# user = os.getenv("DB_USER")
# password = os.getenv("DB_PASSWORD")
# db_host = os.getenv("DB_HOST")
# db_port = os.getenv("DB_PORT")
# db_name = os.getenv("DB_NAME")
db = os.getenv("DB")
# Connect to the database
try:
    engine = create_engine(f"{db}", pool_size=20, max_overflow=10, pool_recycle=300)
except:
    print(
        "Error en inicializar la base de datos\nPosiblemente no iniciada o datos incorrectos"
    )

Session = scoped_session(sessionmaker(bind=engine))


def getSession():
    return Session()


Base = declarative_base()
