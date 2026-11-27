"""Caso de uso: estado de cada ruta (combis urbanas y corredores) a partir de los incidentes activos."""

from __future__ import annotations

from ..domain.entities import EventoVial
from ..domain.rutas import EstadoDeRuta, Ruta, distancia_a_trazo_m, evaluar_ruta

_ORDEN = {"interrumpida": 0, "lenta": 1, "fluida": 2}


def rutas_desde_geojson(coleccion: dict) -> list[Ruta]:
    rutas = []
    for f in coleccion.get("features", []):
        g, p = f.get("geometry") or {}, f.get("properties") or {}
        if g.get("type") != "LineString" or p.get("category") == "lacustre":
            continue
        rutas.append(Ruta(id=p["id"], codigo=p.get("code") or p["id"], nombre=p.get("name", p["id"]),
                          categoria=p.get("category", ""), trazo=tuple((x, y) for x, y in g["coordinates"])))
    return rutas


def estado_de_rutas(rutas: list[Ruta], eventos_activos: list[EventoVial]) -> list[EstadoDeRuta]:
    estados = [evaluar_ruta(r, eventos_activos) for r in rutas]
    return sorted(estados, key=lambda e: (_ORDEN[e.estado], e.ruta.codigo))


def simular_cierre(rutas: list[Ruta], eventos_activos: list[EventoVial], cierre: EventoVial,
                   radio_alternas_m: float = 1500.0) -> dict:
    """Planificación municipal: qué rutas afecta cerrar un tramo y qué rutas cercanas siguen libres como desvío."""
    antes = {e.ruta.id: e for e in estado_de_rutas(rutas, eventos_activos)}
    despues = {e.ruta.id: e for e in estado_de_rutas(rutas, [*eventos_activos, cierre])}
    afectadas = [r for r in rutas if cierre.id in despues[r.id].eventos]
    alternas = [r for r in rutas if r not in afectadas and despues[r.id].estado != "interrumpida"
                and len(r.trazo) > 1 and distancia_a_trazo_m(cierre.lon, cierre.lat, r.trazo) <= radio_alternas_m]
    return {
        "afectadas": [{"id": r.id, "codigo": r.codigo, "nombre": r.nombre, "antes": antes[r.id].estado.value,
                       "despues": despues[r.id].estado.value} for r in afectadas],
        "alternas": [{"id": r.id, "codigo": r.codigo, "nombre": r.nombre, "estado": despues[r.id].estado.value,
                      "distancia_m": round(distancia_a_trazo_m(cierre.lon, cierre.lat, r.trazo))} for r in alternas],
    }
