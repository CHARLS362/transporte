"""Caso de uso: estado de cada ruta (combis urbanas y corredores) a partir de los incidentes activos."""

from __future__ import annotations

from ..domain.entities import EventoVial
from ..domain.rutas import EstadoDeRuta, Ruta, evaluar_ruta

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
