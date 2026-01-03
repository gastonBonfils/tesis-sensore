from fastapi.testclient import TestClient
from src.main_api import app  # donde definiste FastAPI
import pytest
import json
from unittest.mock import patch, mock_open

client = TestClient(app)


def test_validar_expresion_route_success(monkeypatch):
    # Patchear la función interna para que devuelva algo predecible
    monkeypatch.setattr(
        "src.backend.routes.ajustes_route.validar_expresion",
        lambda expresion_string: (0, "funcion_ok"),
    )

    response = client.get("/ajustes/validar_expresion", params={"expr_string": "x+1"})
    assert response.status_code == 200
    assert response.json() == [
        0,
        "funcion_ok",
    ]  # tu endpoint devuelve lista [err, str(res)]


def test_validar_expresion_route_error(monkeypatch):
    # Patcheamos la función interna para que devuelva error
    monkeypatch.setattr(
        "src.backend.routes.ajustes_route.validar_expresion",
        lambda expresion_string: (1, Exception("fallo en expresion")),
    )

    response = client.get("/ajustes/validar_expresion", params={"expr_string": "mal"})

    assert response.status_code == 200
    err, res_str = response.json()
    assert err == 1
    assert "fallo en expresion" in res_str


"""
subida de ajustes
"""


# payload_valido = {
#     "sensorId": 55,
#     "ajustes": {"param1": 1.0, "param2": 2.0},
#     "canal": "A",
# }

# payload_invalido = {"sensorId": 55, "ajustes": {"param1": "no es float"}, "canal": "A"}


# def test_subir_ajustes_success():
#     # Patch de funciones internas y filesystem
#     with patch(
#         "src.backend.routes.ajustes_route.json_a_funcion", return_value=(0, None, None)
#     ), patch("builtins.open", mock_open()) as m_open, patch(
#         "pathlib.Path.exists", return_value=False
#     ):

#         response = client.post("/ajustes/subir", json=payload_valido)
#         assert response.status_code == 200
#         data = response.json()
#         assert data["sensorId"] == 55
#         assert data["ajustes"] == payload_valido["ajustes"]
#         assert data["sePisoNombre"] is False
#         m_open.assert_called_once()  # verificamos que intentó guardar el archivo


# def test_subir_ajustes_error_json_a_funcion():
#     # json_a_funcion devuelve error
#     with patch(
#         "src.backend.routes.ajustes_route.json_a_funcion",
#         return_value=(1, Exception("error json"), None),
#     ):
#         response = client.post("/ajustes/subir", json=payload_valido)
#         assert response.status_code == 422
#         assert "error" in response.json()["detail"]
