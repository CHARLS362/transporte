import json
from pathlib import Path

import pytest

SCHEMA = json.loads(
    (Path(__file__).resolve().parents[3] / "packages" / "contracts" / "evento_vial.schema.json").read_text(encoding="utf-8")
)


def validar_evento(evento: dict) -> None:
    try:
        import jsonschema
    except ImportError:
        jsonschema = None
    if jsonschema:
        esquema = {k: v for k, v in SCHEMA.items() if k not in ("x-endpoints",)}
        jsonschema.validate(evento, esquema)
    else:
        for campo in SCHEMA["required"]:
            assert campo in evento, campo
        assert -17.5 <= evento["lat"] <= -13.0 and -71.2 <= evento["lon"] <= -68.8


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200 and r.json()["status"] == "ok"


def test_eventos_seed_cumplen_contrato(client):
    eventos = client.get("/api/v1/eventos").json()
    assert len(eventos) >= 8
    for e in eventos:
        validar_evento(e)
        if e["id"].startswith("demo-"):
            assert e["origen"] == "demostracion"


def test_reporte_crea_evento_y_aparece_primero(client):
    r = client.post("/api/v1/reportes", json={"texto": "Bloqueo en el puente Maravillas de Juliaca, no pasan los carros"})
    assert r.status_code == 201
    evento = r.json()
    validar_evento(evento)
    assert evento["tipo"] == "bloqueo" and "Maravillas" in evento["lugar"]
    assert evento["origen"] == "real" and evento["estado"] == "activo"
    assert evento["confianza"] > 0.55  # corroborado por el seed demo-001 en el mismo punto
    assert client.get("/api/v1/eventos").json()[0]["id"] == evento["id"]


@pytest.mark.parametrize("cuerpo", [{"texto": "abc"}, {"texto": "Bloqueo grande", "extra": 1}, {}])
def test_reporte_invalido_devuelve_problem_json(client, cuerpo):
    r = client.post("/api/v1/reportes", json=cuerpo)
    assert r.status_code == 422
    assert r.headers["content-type"].startswith("application/problem+json")


def test_resolver_inexistente_404_problem_json(client):
    r = client.post("/api/v1/eventos/no-existe/resolver")
    assert r.status_code == 404
    assert r.headers["content-type"].startswith("application/problem+json")


def test_resolver_saca_el_evento_de_activos(client):
    assert client.post("/api/v1/eventos/demo-004/resolver").json()["estado"] == "resuelto"
    ids = [e["id"] for e in client.get("/api/v1/eventos?estado=activo").json()]
    assert "demo-004" not in ids


def test_alerta_texto_y_audio_mock(client):
    r = client.get("/api/v1/eventos/demo-001/alerta")
    assert r.status_code == 200 and "Puente Maravillas" in r.json()["texto"]
    audio = client.get("/api/v1/eventos/demo-001/alerta.mp3")
    assert audio.status_code == 204 and audio.headers["x-tts-fallback"] == "browser"


def test_resumen_y_catalogos(client):
    assert client.get("/api/v1/resumen").json()["activos"] >= 8
    assert len(client.get("/api/v1/lugares").json()) >= 10
    assert client.get("/api/v1/corredores").json()["type"] == "FeatureCollection"
