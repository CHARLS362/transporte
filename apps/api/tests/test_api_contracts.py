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


def test_corredores_incluye_rutas_urbanas_juliaca(client):
    r = client.get("/api/v1/corredores")
    assert r.status_code == 200
    ids = {f["properties"]["id"] for f in r.json()["features"]}
    assert {"juliaca-urbana-a", "juliaca-urbana-b"} <= ids


def test_rutas_viales_siguen_las_vias(client):
    """Los corredores viales usan el trazo ajustado a OSM (cientos de vértices), no rectas entre hitos."""
    feats = {f["properties"]["id"]: f for f in client.get("/api/v1/corredores").json()["features"]}
    for rid in ("corredor-pe3s", "rtu-02", "juliaca-urbana-a"):
        assert len(feats[rid]["geometry"]["coordinates"]) > 20
        assert "OSM" in feats[rid]["properties"]["geometria"]
    assert len([f for f in feats.values() if f["properties"]["id"] == "corredor-pe3s"]) == 1


def test_estado_rutas_refleja_incidentes(client):
    r = client.get("/api/v1/rutas/estado")
    assert r.status_code == 200
    estados = {x["id"]: x for x in r.json()}
    assert "lacustre-uros-taquile" not in estados
    assert estados["juliaca-urbana-b"]["estado"] in {"lenta", "interrumpida"}  # demo-013/014 sobre la ruta
    assert r.json()[0]["estado"] != "fluida" or all(x["estado"] == "fluida" for x in r.json())


def test_planificar_cierre_mantenimiento(client):
    r = client.get("/api/v1/planificacion/cierre", params={"lugar_id": "circunvalacion-juliaca"})
    assert r.status_code == 200
    d = r.json()
    assert any(a["id"] == "juliaca-urbana-b" and a["despues"] == "interrumpida" for a in d["afectadas"])
    assert all(x["id"] not in {a["id"] for a in d["afectadas"]} for x in d["alternas"])
    assert client.get("/api/v1/planificacion/cierre", params={"lugar_id": "no-existe"}).status_code == 404
