"""
Módulo encargado de manejar los errores de los sockets y comunicarse
con la tabla de control.

Errores de cliente (despues de primer msg):
- timeout error
- incomplete
- divide
- defective


Errores de servidor
- unpack_error
- upload_error
- error en las excepciones no controladas

"""

import struct
from .defective_criteria import check_all_fields
from db.db_control_manager import update_timeout_error, update_id_clash_error

# Los numeros no tienen nada de especial
NO_ERRORS = 0
DEFECTIVE_MSG_ERROR = 1
TIMEOUT_ERROR = 2
UNPACK_ERROR = 3
INCOMPLETE_ERROR = 4
DIVIDE_MSG_ERROR = 5
UPLOAD_ERROR = 6
ID_CLASH_ERROR = 7
SERVER_ERROR = 8

SUCCESS_FIRST_MESSAGE = True


def handle_anonymus_errors(error_type): ...


def handle_errors(molino_id=None, error_type=None, msg=None):
    """Manejo de errores
    Si no tenemos id, entonces marcamos el error como anonimo

    Si Sabemos la id entonces nos salen los siguientes casos
    - Error de timeout, no tiene msg -> marcamos error_timeout y listo
    - Error de incompleto, tiene msg -> vemos que campo puede faltar
    - Error defective, tiene msg -> vemos que datos tienen errores y
        y los marcamos todos juntos
    - Error de upload, similar a defective

    - Error dividir msg, tiene msg -> lo marcamos


    - Error de unpack, tiene msg -> error demasiado fiero.
    """
    if molino_id is None:
        handle_anonymus_errors(error_type=error_type)
    else:
        # Errores con mensaje adjunto
        # Error de defectuoso (<115) o incompleto (len(tupla)!= 10)
        if error_type == DEFECTIVE_MSG_ERROR:
            defective_error(molino_id=molino_id, msg=msg)
        elif error_type == DIVIDE_MSG_ERROR:
            ...

        # Errores que son mas de server
        elif error_type == UNPACK_ERROR or error_type == SERVER_ERROR:
            # El unpack error es mas error de server que otra cosa
            server_error(molino_id=molino_id, msg=msg)

        # --- Errores sin mensaje ---
        # Error de timeout, simplemente marcamos la hora en el id
        elif error_type == TIMEOUT_ERROR:
            update_timeout_error(molino_id=molino_id)
        # Error de clash de id
        elif error_type == ID_CLASH_ERROR:
            update_id_clash_error(molino_id=molino_id)


def defective_error(molino_id, msg):
    """
    El msg es el crudo, hay que unpack etc

    Errores defectuosos
    Son de la forma tq size < 115.
    Esto suele pasar cuando estan incompletos o cuando un dato viene mal medido
    Por ejemplo:
    - Si tb o tt = 0.0 (y no 0.00)
    - Temperatura = 0
    """
    msg_size = len(msg)
    # if msg_size < 115:
    # logging.warning(f"{address} | Defectuoso | RECV [{msg_size}]: {msg}")
    # return DEFECTIVE_MSG_ERROR, None

    # ------------ Bloque desempaquetar ---------------
    # que haya error acá es muy raro (nunca me pasó), por lo que es un por
    # las dudas muy fuerte
    format = str(msg_size) + "s"
    try:
        # unpack se encarga de "transformar" el dato a string
        unpacked_msg = struct.unpack(format, msg)
    except Exception as e:
        # error fiero
        return None

    try:
        data = msg.decode("utf-8").split("|")
        # data es la tupla de datos
        # si todo esta bien deberían ser 10 datos
        # este tipo de msg se considera incompleto
        if len(data) != 10:
            # El dato puede llegar a estar incompleto
            ...

    except Exception as e:
        # Este except capaz que no se entra
        # este error debería ocurrir cuando el cliente manda cualquier cosa

        # return DIVIDE_MSG_ERROR, None
        ...

    # Se pasa la tupla de datos a esa funcion y se encarga de subir todo
    data_tuple = tuple(data)
    check_all_fields(molino_id=molino_id, data_tuple=data_tuple)

def unpack_error(molino_id): ...


def incomplete_error(molino_id): ...


def server_error(molino_id=None, msg=None): ...


