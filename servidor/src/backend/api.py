# from db.models import Medicion
from db.db_manager import uploadMedicion, getLastHours
import time

def api_prueba():
    while True:
        mediciones = getLastHours(last_hours=12)
        print(mediciones)    

        time.sleep(0.1)


if __name__ == "__main__":
    api_prueba()