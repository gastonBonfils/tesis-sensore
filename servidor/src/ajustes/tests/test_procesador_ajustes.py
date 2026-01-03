import pytest
from sympy import Symbol
from src.ajustes.procesador_ajustes import validar_expresion, TODO_OK, ERROR


def test_validar_expresion_simple():
    estado, res = validar_expresion("x + 1")
    assert estado == TODO_OK
    assert res.free_symbols == {Symbol("x")}


def test_validar_expresion_constante():
    estado, res = validar_expresion("5")
    assert estado == TODO_OK
    assert res.free_symbols == set()


def test_validar_expresion_simbolo_invalido():
    estado, error = validar_expresion("x + y")
    assert estado == ERROR
    assert "Expresión inválida" in str(error)


def test_validar_expresion_solo_x():
    estado, res = validar_expresion("x")
    assert estado == TODO_OK
    assert res.free_symbols == {Symbol("x")}


def test_validar_expresion_sin_simbolos():
    estado, res = validar_expresion("2")
    assert estado == TODO_OK
    assert res.free_symbols == set()


def test_validar_expresion_con_punto():
    estado, res = validar_expresion("3.14 * x")
    assert estado == TODO_OK
    assert res.free_symbols == {Symbol("x")}


def test_validar_expresion_con_coma():
    estado, error = validar_expresion("3,14 * x")
    assert estado == ERROR
    # assert "Expresión inválida" in str(error)


def test_validar_expresion_sintaxis_invalida():
    estado, error = validar_expresion("x + ")
    assert estado == ERROR
    assert "Error" in str(error) or isinstance(error, Exception)


def test_validar_expresion_funcion_math():
    estado, res = validar_expresion("x**2 + 2*x + 1")
    assert estado == TODO_OK
    assert res.free_symbols == {Symbol("x")}


def test_validar_expresion_condicion():
    estado, res = validar_expresion("(x > 0) & (x < 10)")
    assert estado == TODO_OK
    assert res.free_symbols == {Symbol("x")}


def test_validar_expresion_or():
    estado, res = validar_expresion("(x > 0) | (x < 10)")
    assert estado == TODO_OK
    assert res.free_symbols == {Symbol("x")}


# --- Tests for caso_a_funcion ---
from src.ajustes.procesador_ajustes import caso_a_funcion, TORMENTA, TIEMPO_BUENO


def test_caso_a_funcion_tormenta():
    json_data = {
        f"ajuste_canal_{TORMENTA}": [
            {"expression": "x*2", "condition": "x > 0"},
            {"expression": "x*3", "condition": "x <= 0"},
        ]
    }
    estado, func = caso_a_funcion(json_data, TORMENTA)
    assert estado == 0
    assert callable(func)
    assert func(5) == 10
    assert func(-2) == -6


def test_caso_a_funcion_bueno():
    json_data = {
        f"ajuste_canal_{TIEMPO_BUENO}": [
            {"expression": "x+1", "condition": "x > 0"},
            {"expression": "x-1", "condition": "x <= 0"},
        ]
    }
    estado, func = caso_a_funcion(json_data, TIEMPO_BUENO)
    assert estado == 0
    assert callable(func)
    assert func(3) == 4
    assert func(-3) == -4


def test_caso_a_funcion_invalid_canal():
    json_data = {}
    estado, error = caso_a_funcion(json_data, "invalido")
    assert estado == -1
    assert "Canal mal especificado" in str(error)


def test_caso_a_funcion_invalid_expression():
    json_data = {
        f"ajuste_canal_{TORMENTA}": [
            {"expression": "x+y", "condition": "x > 0"},
        ]
    }
    estado, error = caso_a_funcion(json_data, TORMENTA)
    assert estado == -1
    assert "Expresión inválida" in str(error)


# --- Tests for json_a_funcion ---
from src.ajustes.procesador_ajustes import json_a_funcion


def test_json_a_funcion_ok():
    json_data = {
        "ajuste_canal_tiempo_tormenta": [
            {"expression": "x*2", "condition": "x > 0"},
            {"expression": "x*3", "condition": "x <= 0"},
        ],
        "ajuste_canal_tiempo_bueno": [
            {"expression": "x+1", "condition": "x > 0"},
            {"expression": "x-1", "condition": "x <= 0"},
        ],
    }
    estado, h_tormenta, h_bueno = json_a_funcion(json_data)
    assert estado == 0
    assert callable(h_tormenta)
    assert callable(h_bueno)
    assert h_tormenta(5) == 10
    assert h_tormenta(-2) == -6
    assert h_bueno(3) == 4
    assert h_bueno(-3) == -4


def test_json_a_funcion_empty():
    json_data = {"ajuste_canal_tiempo_tormenta": [], "ajuste_canal_tiempo_bueno": []}
    estado, h_tormenta, h_bueno = json_a_funcion(json_data)
    assert estado == 0
    assert h_tormenta is None
    assert h_bueno is None


def test_json_a_funcion_invalid_expression():
    json_data = {
        "ajuste_canal_tiempo_tormenta": [
            {"expression": "x+y", "condition": "x > 0"},
        ],
        "ajuste_canal_tiempo_bueno": [],
    }
    estado, error, h_bueno = json_a_funcion(json_data)
    assert estado == -1
    assert "Expresión inválida" in str(error)
    assert h_bueno is None


def test_json_a_funcion_invalid_condition():
    json_data = {
        "ajuste_canal_tiempo_tormenta": [
            {"expression": "x*2", "condition": "x+y > 0"},
        ],
        "ajuste_canal_tiempo_bueno": [],
    }
    estado, error, h_bueno = json_a_funcion(json_data)
    assert estado == -1
    assert "Expresión inválida" in str(error)
    assert h_bueno is None


# --- Tests for get_funcion_ajuste ---
import os
import tempfile
import json
from src.ajustes.procesador_ajustes import get_funcion_ajuste, RUTA_JSONS


def test_get_funcion_ajuste_ok(monkeypatch):
    # Create a temporary ajustes json file
    sensor_id = 9999
    ajustes_data = {
        "ajuste_canal_tiempo_tormenta": [
            {"expression": "x*2", "condition": "x > 0"},
            {"expression": "x*3", "condition": "x <= 0"},
        ],
        "ajuste_canal_tiempo_bueno": [
            {"expression": "x+1", "condition": "x > 0"},
            {"expression": "x-1", "condition": "x <= 0"},
        ],
    }
    os.makedirs(RUTA_JSONS, exist_ok=True)
    file_path = os.path.join(RUTA_JSONS, f"ajustes_{sensor_id}.json")
    with open(file_path, "w") as f:
        json.dump(ajustes_data, f)

    try:
        f_tormenta, f_bueno = get_funcion_ajuste(sensor_id)
        assert callable(f_tormenta)
        assert callable(f_bueno)
        assert f_tormenta(5) == 10
        assert f_tormenta(-2) == -6
        assert f_bueno(3) == 4
        assert f_bueno(-3) == -4
    finally:
        os.remove(file_path)


def test_get_funcion_ajuste_file_not_found():
    # Should return identity functions if file does not exist
    sensor_id = 123456789  # unlikely to exist
    f_tormenta, f_bueno = get_funcion_ajuste(sensor_id)
    assert callable(f_tormenta)
    assert callable(f_bueno)
    assert f_tormenta(2) == 2
    assert f_bueno(-1) == -1


"""
tests para
"""
