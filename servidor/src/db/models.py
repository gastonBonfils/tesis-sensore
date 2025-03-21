from sqlalchemy import Column, Integer, String, DateTime, Float, PrimaryKeyConstraint

# from sqlalchemy.ext.declarative import declarative_base
from .declarative_base import Base, engine

# Base = declarative_base()


class Medicion(Base):
    """
    2025-02-20T10:14:33 | ('127.0.0.1', 60908) | Normal | RECV [115]: b'03 | 001cffffffffffff4e454832 |
     17.95 |    115.81 | 40.8 |    152.51 | 1007 | 0 | 13.40 | 2025-02-20 - 08:14:25'


    #   id |    id hex   | tiempo tormenta |  tiempo bueno | temp_interna | canal_descarga | rpm  | dato placa  | voltaje bateria  |    hora medida
    # b'03 | 001c...4832 | 17.95           |    115.81     | 40.8         |    152.51      | 1007 | 0           | 13.40            | 2025-02-20 - 08:14:25'

    La tabla no posee primary key, pero en caso que sea necesaria lo recomendable seria
    id_molino y fecha_medida


    Explicación de las columnas
    fecha_recibido (DateTime) : fecha en la que se recibe la medicion
        la fecha se guarda en formato YYYY:MM:DD HH:MM:SS
        si el dato llega, por ejemplo, sin segundos, entonces se guarda normal
        pero con SS=00

    fecha_medida  (DateTime)  : similar a fecha_recibido pero es la fecha en la
        que se registró el dato


    tiempo_tormenta = Column(Float)
    tiempo_bueno    = Column(Float)
    temp_interna = Column(Float)
    canal_descarga = Column(Float)
    rpm = Column(Integer)
    status_sd = Column(Integer)
    voltaje_bateria = Column(Float)

    """

    __tablename__ = "Medicion"

    primary_key = Column(Integer, primary_key=True, autoincrement=True)

    fecha_recibido = Column(DateTime)

    # no se si los sizes son correctos
    molino_id_bin = Column(String(8))
    molino_id_hex = Column(String(32))
    tiempo_tormenta = Column(Float)
    tiempo_bueno = Column(Float)
    temp_interna = Column(Float)
    canal_descarga = Column(Float)
    rpm = Column(Integer)
    status_sd = Column(Integer)
    voltaje_bateria = Column(Float)

    fecha_medida = Column(DateTime)

    # datos ajustados
    tiempo_tormenta_ajustado = Column(Float)
    tiempo_bueno_ajustado = Column(Float)

    def __init__(
        self,
        fecha_recibido,
        molino_id_bin,
        molino_id_hex,
        tiempo_tormenta,
        tiempo_bueno,
        temp_interna,
        canal_descarga,
        rpm,
        status_sd,
        voltaje_bateria,
        fecha_medida,
        # nuevos datos
        tiempo_tormenta_ajustado,
        tiempo_bueno_ajustado,
    ):
        self.fecha_recibido = fecha_recibido
        self.molino_id_bin = molino_id_bin
        self.molino_id_hex = molino_id_hex
        self.tiempo_tormenta = tiempo_tormenta
        self.tiempo_bueno = tiempo_bueno
        self.temp_interna = temp_interna
        self.canal_descarga = canal_descarga
        self.rpm = rpm
        self.status_sd = status_sd
        self.voltaje_bateria = voltaje_bateria

        self.fecha_medida = fecha_medida

        self.tiempo_tormenta_ajustado = tiempo_tormenta_ajustado
        self.tiempo_bueno_ajustado = tiempo_bueno_ajustado

    def __repr__(self):
        return (
            f"<Medicion(fecha_recibido={self.fecha_recibido}, molino_id_bin={self.molino_id_bin}, "
            f"molino_id_hex={self.molino_id_hex}, tiempo_tormenta={self.tiempo_tormenta}, "
            f"tiempo_bueno={self.tiempo_bueno}, temp_interna={self.temp_interna}, "
            f"canal_descarga={self.canal_descarga}, rpm={self.rpm}, status_sd={self.status_sd}, "
            f"voltaje_bateria={self.voltaje_bateria}, tiempo_tormenta_ajustado={self.tiempo_tormenta_ajustado}, "
            f"tiempo_bueno_ajustado={self.tiempo_bueno_ajustado}, fecha_medida={self.fecha_medida})>"
        )


Base.metadata.create_all(engine)
