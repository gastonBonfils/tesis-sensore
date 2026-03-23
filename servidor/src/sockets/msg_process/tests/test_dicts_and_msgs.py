import pytest
from unittest.mock import patch, MagicMock
from src.sockets.msg_process.msg_to_data import classify_msg
from src.sockets.msg_process.dicts_to_db import upload_data_normal

# Mensajes de prueba
RUIDO_MSG = b"\xff" * 5  # struct.unpack va a funcionar pero podemos simular error
SIN_PIPE_MSG = b"1234567890"  # no hay '|'
CONTROL_MSG = (
    b"c|55|..." + b"|" * 7
)  # cualquier largo > 0, solo importa el primer campo
INCOMPLETO_MSG = b"1|2|3"  # menos de 10 campos
NORMAL_MSG = b"1|2|3|4|5|6|7|8|9|10"  # 10 campos

ADDRESS = "test_addr"


@pytest.mark.parametrize("print_counter", [0, 5])
def test_classify_msg_normal(print_counter):
    """Caso normal: 10 campos, no control"""
    with patch("src.sockets.msg_process.msg_to_data.dict_normal") as mock_normal:
        mock_normal.return_value = {"tipo": "normal", "id": 1}
        result = classify_msg(NORMAL_MSG, ADDRESS, print_counter)
        mock_normal.assert_called_once()
        assert result["tipo"] == "normal"


def test_classify_msg_control():
    """Caso control: primer campo 'c'"""
    with patch("src.sockets.msg_process.msg_to_data.dict_control") as mock_control:
        mock_control.return_value = {"tipo": "control", "id": 55}
        result = classify_msg(CONTROL_MSG, ADDRESS, 0)
        mock_control.assert_called_once()
        assert result["tipo"] == "control"


def test_classify_msg_incompleto():
    """Caso data incompleta: len != 10"""
    with patch("src.sockets.msg_process.msg_to_data.dict_ruido") as mock_ruido:
        mock_ruido.return_value = {"tipo": "ruido", "id": None}
        result = classify_msg(INCOMPLETO_MSG, ADDRESS, 0)
        mock_ruido.assert_called_once()
        assert result["tipo"] == "ruido"


def test_classify_msg_sin_pipe():
    """Caso sin pipe: msg no se puede dividir"""
    with patch("src.sockets.msg_process.msg_to_data.dict_ruido") as mock_ruido:
        mock_ruido.return_value = {"tipo": "ruido", "id": None}
        result = classify_msg(SIN_PIPE_MSG, ADDRESS, 0)
        mock_ruido.assert_called_once()
        assert result["tipo"] == "ruido"


def test_classify_msg_ruido_unpack():
    """Caso error en unpack"""
    with patch("struct.unpack", side_effect=Exception("fail_unpack")), patch(
        "src.sockets.msg_process.msg_to_data.dict_ruido"
    ) as mock_ruido:
        mock_ruido.return_value = {"tipo": "ruido", "id": None}
        result = classify_msg(RUIDO_MSG, ADDRESS, 0)
        mock_ruido.assert_called_once()
        assert result["tipo"] == "ruido"
