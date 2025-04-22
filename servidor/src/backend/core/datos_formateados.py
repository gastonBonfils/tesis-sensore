"""
Este módulo consiste en formatear los datos de la manera que acepta el frontend
A highcharts le gustan los datos de la forma

[[fecha1, dato1], [fecha2, dato2],...]


"""

from src.db.db_manager import getLastHoursMinimal


def getLastHourFormatted(molino_id, hours=1):
    full_data = getLastHoursMinimal(molino_id=molino_id, last_hours=hours)
    return full_data
