"""Estado de una ruta de transporte según los incidentes activos cercanos (regla pura, sin frameworks).

Responde la pregunta del pasajero y del operador: "¿mi ruta está circulando?".
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from enum import StrEnum

from .entities import EventoVial, Severidad, TipoEvento

_M_POR_GRADO = 111_320.0
RADIO_URBANO_M = 120.0
RADIO_INTERURBANO_M = 400.0
_PESO = {Severidad.BAJA: 1, Severidad.MEDIA: 2, Severidad.ALTA: 3, Severidad.CRITICA: 4}


class EstadoRuta(StrEnum):
    FLUIDA = "fluida"
    LENTA = "lenta"
    INTERRUMPIDA = "interrumpida"


VELOCIDAD_RELATIVA = {EstadoRuta.FLUIDA: 1.0, EstadoRuta.LENTA: 0.45, EstadoRuta.INTERRUMPIDA: 0.1}


@dataclass(frozen=True, slots=True)
class Ruta:
    id: str
    codigo: str
    nombre: str
    categoria: str
    trazo: tuple[tuple[float, float], ...]  # (lon, lat)


@dataclass(frozen=True, slots=True)
class EstadoDeRuta:
    ruta: Ruta
    estado: EstadoRuta
    eventos: tuple[str, ...]
    velocidad_relativa: float


def distancia_a_trazo_m(lon: float, lat: float, trazo: tuple[tuple[float, float], ...]) -> float:
    """Distancia mínima (m) de un punto a una polilínea (proyección equirectangular local, error < 1 %)."""
    kx = _M_POR_GRADO * math.cos(math.radians(lat))
    px, py = lon * kx, lat * _M_POR_GRADO
    mejor = math.inf
    for (x1, y1), (x2, y2) in zip(trazo, trazo[1:], strict=False):
        ax, ay, bx, by = x1 * kx, y1 * _M_POR_GRADO, x2 * kx, y2 * _M_POR_GRADO
        dx, dy = bx - ax, by - ay
        t = 0.0 if dx == dy == 0 else max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
        mejor = min(mejor, math.hypot(px - (ax + t * dx), py - (ay + t * dy)))
    return mejor


def afecta(evento: EventoVial, ruta: Ruta) -> bool:
    if evento.corredor_id == ruta.id:
        return True
    radio = RADIO_URBANO_M if ruta.categoria == "urbano" else RADIO_INTERURBANO_M
    return len(ruta.trazo) > 1 and distancia_a_trazo_m(evento.lon, evento.lat, ruta.trazo) <= radio


def evaluar_ruta(ruta: Ruta, eventos: list[EventoVial]) -> EstadoDeRuta:
    """Bloqueo o severidad crítica interrumpe; incidentes medios o mayores la vuelven lenta."""
    cercanos = [e for e in eventos if afecta(e, ruta)]
    puntaje = max((_PESO[e.severidad] + (1 if e.tipo is TipoEvento.BLOQUEO else 0) for e in cercanos), default=0)
    estado = EstadoRuta.INTERRUMPIDA if puntaje >= 4 else EstadoRuta.LENTA if puntaje >= 2 else EstadoRuta.FLUIDA
    return EstadoDeRuta(ruta, estado, tuple(e.id for e in cercanos), VELOCIDAD_RELATIVA[estado])
