"""
Módulo encargado de manejar los errores de los sockets y comunicarse
con la tabla de control.


"""

NO_ERRORS = 0
DEFECTIVE_MSG_ERROR = 1
TIMEOUT_ERROR = 2
UNPACK_ERROR = 3
INCOMPLETE_ERROR = 4
DIVIDE_MSG_ERROR = 5
UPLOAD_ERROR = 6
ID_CLASH_ERROR = 7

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
    # else:


def defective_error(molino_id): ...


def timeout_error(molino_id): ...


def unpack_error(molino_id): ...


def incomplete_error(molino_id): ...


def handle_disconnect(molino_id): ...
