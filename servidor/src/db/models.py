from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Medicion(Base):
    """
    2025-02-20T10:14:33 | ('127.0.0.1', 60908) | Normal | RECV [115]: b'03 | 001cffffffffffff4e454832 |
     17.95 |    115.81 | 40.8 |    152.51 | 1007 | 0 | 13.40 | 2025-02-20 - 08:14:25'
    """
    __tablename__ = "Medición"

    """
    Explicación de las columnas
    fecha_recibido (DateTime) : fecha en la que se recibe la medicion
        la fecha se guarda en formato YYYY:MM:DD HH:MM:SS
        si el dato llega, por ejemplo, sin segundos, entonces se guarda normal
        pero con SS=00

    fecha_medida  (DateTime)  : similar a fecha_recibido pero es la fecha en la
        que se registró el dato
    """
    fecha_recibido = Column(DateTime) 
    fecha_medica = Column(DateTime)
