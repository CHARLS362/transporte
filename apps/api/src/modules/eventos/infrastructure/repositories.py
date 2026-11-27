"""Adaptadores de persistencia. En memoria para la demo; PostGIS implementa los mismos puertos en producción."""

from __future__ import annotations

import json
import logging
import threading
from datetime import datetime
from pathlib import Path

from ..domain.entities import Estado, EventoVial, Fuente, Lugar, Origen, Severidad, TipoEvento

log = logging.getLogger(__name__)


class EventoRepositoryMemoria:
    def __init__(self, iniciales: list[EventoVial] | None = None) -> None:
        self._lock = threading.Lock()
        self._datos: dict[str, EventoVial] = {e.id: e for e in iniciales or []}

    def listar(self, solo_activos: bool = False) -> list[EventoVial]:
        with self._lock:
            return [e for e in self._datos.values() if e.activo or not solo_activos]

    def obtener(self, evento_id: str) -> EventoVial | None:
        with self._lock:
            return self._datos.get(evento_id)

    def guardar(self, evento: EventoVial) -> None:
        with self._lock:
            self._datos[evento.id] = evento


class LugarRepositoryMemoria:
    def __init__(self, lugares: list[Lugar]) -> None:
        self._lugares = list(lugares)

    def listar(self) -> list[Lugar]:
        return list(self._lugares)


def _leer_json(ruta: Path) -> list[dict]:
    if not ruta.exists():
        log.warning("Seed no encontrado: %s", ruta)
        return []
    return json.loads(ruta.read_text(encoding="utf-8"))


def cargar_lugares(seeds_dir: Path) -> list[Lugar]:
    return [
        Lugar(
            id=d["id"],
            nombre=d["nombre"],
            lat=float(d["lat"]),
            lon=float(d["lon"]),
            corredor_id=d.get("corredor_id"),
            alias=tuple(d.get("alias", [])),
        )
        for d in _leer_json(seeds_dir / "lugares.json")
    ]


def cargar_eventos(seeds_dir: Path) -> list[EventoVial]:
    eventos: list[EventoVial] = []
    for d in _leer_json(seeds_dir / "eventos_demo.json"):
        eventos.append(
            EventoVial(
                id=d["id"],
                tipo=TipoEvento(d["tipo"]),
                severidad=Severidad(d["severidad"]),
                descripcion=d["descripcion"],
                lugar=d["lugar"],
                lat=float(d["lat"]),
                lon=float(d["lon"]),
                corredor_id=d.get("corredor_id"),
                fuente=Fuente(d["fuente"]),
                confianza=float(d["confianza"]),
                estado=Estado(d.get("estado", "activo")),
                origen=Origen.DEMOSTRACION,
                creado_en=datetime.fromisoformat(d["creado_en"]),
            )
        )
    return eventos


def cargar_corredores(geojson_path: Path) -> dict:
    if not geojson_path.exists():
        return {"type": "FeatureCollection", "features": []}
    return json.loads(geojson_path.read_text(encoding="utf-8"))


def cargar_capas_rutas(corredores_path: Path, seeds_dir: Path) -> dict:
    """Corredores de referencia + capas de data/seeds/rutas_*.geojson.

    Una feature con el mismo id reemplaza a la de referencia (p. ej. el trazo ajustado a las vías
    por scripts/ajustar_rutas_osrm.py sustituye a la polilínea recta); las ids nuevas se agregan.
    """
    base = cargar_corredores(corredores_path)
    posicion = {f.get("properties", {}).get("id"): i for i, f in enumerate(base["features"])}
    for extra in sorted(seeds_dir.glob("rutas_*.geojson")):
        for f in cargar_corredores(extra)["features"]:
            fid = f.get("properties", {}).get("id")
            if fid in posicion:
                base["features"][posicion[fid]] = f
            else:
                posicion[fid] = len(base["features"])
                base["features"].append(f)
    return base
