from sqlalchemy import Column, Integer, String, DateTime, Float, JSON, Index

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
    molino_id_bin = Column(Integer)
    molino_id_hex = Column(String(32))
    tiempo_tormenta = Column(Float)
    tiempo_bueno = Column(Float)
    temp_interna = Column(Float)
    canal_descarga = Column(Float)
    rpm = Column(Integer)
    status_sd = Column(Integer)
    voltaje_bateria = Column(Float)

    # actua de indice
    fecha_medida = Column(DateTime, index=True)

    # datos ajustados
    tiempo_tormenta_ajustado = Column(Float)
    tiempo_bueno_ajustado = Column(Float)

    __table_args__ = (
        Index("idx_fecha_recibido", "fecha_recibido"),
        Index("idx_fecha_medida", "fecha_medida"),
        Index("idx_id_fecha_medida", "molino_id_bin", "fecha_medida"),
    )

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


class Control(Base):
    """
    Una tabla de ejemplo sería

    | id  | hora_arranque       | error_id_clash      | error_tiempo_bueno  | ... | error_temperatura   | ... |
    | --- | ------------------- | ------------------- | ------------------- | --- | ------------------- | --- |
    | 1   | 2025-05-13T10:00:00 | null                | 2025-05-13T13:45:00 | ... | null                | ... |
    | 2   | null                | 2025-05-13T12:30:22 | null                | ... | 2025-04-11T09:00:00 | ... |
    | 3   | null                | 2025-04-11T10:00:00 | null                | ... | null                | ... |

    La manera de interpretar la tabla es (suponiendo que hoy es 2025-05-13T14:00:00):
    Para el molino id=1

    - Esta prendido andando hace 4 hs
    - Nunca tuvo error de id_clash
    - Hace 15 minutos tuvo un error de medicion tiempo_bueno, por lo que es relevante

    Para el molino id=2

    - Esta apagado (mejor dicho, esta desconectado)
    - Tuvo un error de clash de id hoy
    - Tuvo un error de medicion temperatura hace un mes, por lo que no es relevante

    Para el molino id=3

    - está apagado
    - tuvo un error de id_clash hace unos meses, no es relevante
    - No tuvo errores de malas mediciones

    Luego a esta tabla la consultariamos por id del molino y obtendriamos su estado actual

    En las consultas extras se tiene que agregar el campo de ultimo dato recibido


    """

    __tablename__ = "Control"

    molino_id_bin = Column(Integer, primary_key=True)
    hora_arranque = Column(DateTime, nullable=True)

    error_id_clash = Column(DateTime, nullable=True)
    error_timeout = Column(DateTime, nullable=True)

    # errores de medicion.
    # Son una fecha o null
    error_tiempo_tormenta = Column(DateTime, nullable=True)
    error_tiempo_bueno = Column(DateTime, nullable=True)
    error_temp_interna = Column(DateTime, nullable=True)
    error_canal_descarga = Column(DateTime, nullable=True)
    error_rpm = Column(DateTime, nullable=True)
    error_status_sd = Column(DateTime, nullable=True)
    error_voltaje_bateria = Column(DateTime, nullable=True)

    def __init__(
        self,
        molino_id_bin,
        hora_arranque,
        error_id_clash=None,
        error_timeout=None,
        error_tiempo_tormenta=None,
        error_tiempo_bueno=None,
        error_temp_interna=None,
        error_canal_descarga=None,
        error_rpm=None,
        error_status_sd=None,
        error_voltaje_bateria=None,
    ):
        self.molino_id_bin = molino_id_bin
        self.hora_arranque = hora_arranque
        self.error_id_clash = error_id_clash
        self.error_timeout = error_timeout
        self.error_tiempo_tormenta = error_tiempo_tormenta
        self.error_tiempo_bueno = error_tiempo_bueno
        self.error_temp_interna = error_temp_interna
        self.error_canal_descarga = error_canal_descarga
        self.error_rpm = error_rpm
        self.error_status_sd = error_status_sd
        self.error_voltaje_bateria = error_voltaje_bateria

    def __repr__(self):
        return f"""
            <Control
            (molino_id_bin={self.molino_id_bin}, hora_arranque={self.hora_arranque}, 
            error_id_clash={self.error_id_clash}, error_timeout={self.error_timeout},
            error_tiempo_tormenta={self.error_tiempo_tormenta}, 
            error_tiempo_bueno={self.error_tiempo_bueno}, error_temp_interna={self.error_temp_interna}, 
            error_canal_descarga={self.error_canal_descarga}, error_rpm={self.error_rpm}, 
            error_status_sd={self.error_status_sd}, error_voltaje_bateria={self.error_voltaje_bateria})
            >
            """


# Base.metadata.create_all(engine)
