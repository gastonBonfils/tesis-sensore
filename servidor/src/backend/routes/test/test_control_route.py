from unittest.mock import patch
from fastapi.testclient import TestClient


from src.main_api import app

client = TestClient(app)


def test_get_semaforo_ids():
    # Mock de ejemplo que queremos que devuelva la función
    mock_ids = [5, 8, 9]

    with patch(
        "src.backend.routes.control_route.get_ids_activas", return_value=mock_ids
    ):
        response = client.get("/control/semaforo/ids")

    # Verificamos status code y contenido
    assert response.status_code == 200
    assert response.json() == mock_ids
