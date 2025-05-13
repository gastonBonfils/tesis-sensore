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


def handle_errors(molino_id=None, error_type=None, msg=None):
    print(f"Error de {error_type}, para id {molino_id}")


def defective_error(molino_id): ...


def timeout_error(molino_id): ...


def unpack_error(molino_id): ...


def incomplete_error(molino_id): ...


def handle_disconnect(molino_id): ...
