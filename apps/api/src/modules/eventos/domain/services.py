"""Reglas de negocio puras: clasificación determinística de reportes, ubicación y confianza.

Es el modo `AI_PROVIDER=mock` (determinístico, sin red). Un LLM real se conecta
implementando `ExtractorReporte` en infrastructure/, sin tocar este módulo.
"""

from __future__ import annotations

import unicodedata
from collections.abc import Iterable

from .entities import Fuente, Lugar, Severidad, TipoEvento

_PALABRAS_TIPO: tuple[tuple[TipoEvento, tuple[str, ...]], ...] = (
    (TipoEvento.BLOQUEO, ("bloqueo", "bloquean", "bloqueado", "paro", "cerrado", "cierre", "piedras", "no pasan")),
    (TipoEvento.ACCIDENTE, ("accidente", "choque", "volcadura", "atropello", "herido", "chocaron")),
    (TipoEvento.GRANIZO, ("granizo", "granizada")),
    (TipoEvento.NEBLINA, ("neblina", "niebla", "visibilidad")),
    (TipoEvento.HELADA, ("helada", "hielo", "escarcha", "congelad")),
    (TipoEvento.OBRA, ("obra", "obras", "trabajos", "desvio por", "maquinaria")),
    (TipoEvento.CONGESTION, ("trafico", "congestion", "atasco", "embotellamiento", "cola de")),
)

_SEVERIDAD_BASE: dict[TipoEvento, Severidad] = {
    TipoEvento.BLOQUEO: Severidad.ALTA,
    TipoEvento.ACCIDENTE: Severidad.ALTA,
    TipoEvento.GRANIZO: Severidad.MEDIA,
    TipoEvento.NEBLINA: Severidad.MEDIA,
    TipoEvento.HELADA: Severidad.MEDIA,
    TipoEvento.OBRA: Severidad.BAJA,
    TipoEvento.CONGESTION: Severidad.BAJA,
    TipoEvento.OTRO: Severidad.BAJA,
}

_ESCALAR = ("total", "grave", "fuerte", "muertos", "heridos", "urgente", "peligro", "intensa", "intenso")
_ORDEN = (Severidad.BAJA, Severidad.MEDIA, Severidad.ALTA, Severidad.CRITICA)

_CONFIANZA_BASE: dict[Fuente, float] = {
    Fuente.CIUDADANO: 0.55,
    Fuente.CAMARA: 0.75,
    Fuente.CLIMA: 0.8,
    Fuente.OPERADOR: 0.9,
}


def normalizar(texto: str) -> str:
    """Minúsculas y sin tildes, para comparar palabras clave."""
    sin_tildes = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode("ascii")
    return " ".join(sin_tildes.lower().split())


def clasificar_reporte(texto: str) -> tuple[TipoEvento, Severidad]:
    t = normalizar(texto)
    tipo = next(
        (tipo for tipo, palabras in _PALABRAS_TIPO if any(p in t for p in palabras)),
        TipoEvento.OTRO,
    )
    severidad = _SEVERIDAD_BASE[tipo]
    if any(p in t for p in _ESCALAR):
        severidad = _ORDEN[min(_ORDEN.index(severidad) + 1, len(_ORDEN) - 1)]
    return tipo, severidad


def resolver_lugar(texto: str, lugares: Iterable[Lugar], lugar_id: str | None = None) -> Lugar | None:
    lista = list(lugares)
    if lugar_id:
        encontrado = next((lugar for lugar in lista if lugar.id == lugar_id), None)
        if encontrado:
            return encontrado
    t = normalizar(texto)
    mejor: tuple[int, Lugar] | None = None
    for lugar in lista:
        aciertos = sum(1 for alias in lugar.alias if normalizar(alias) in t)
        if aciertos and (mejor is None or aciertos > mejor[0]):
            mejor = (aciertos, lugar)
    return mejor[1] if mejor else None


def calcular_confianza(fuente: Fuente, corroboraciones: int = 0) -> float:
    """Confianza base por fuente + 0.1 por cada reporte corroborante, tope 0.99."""
    base = _CONFIANZA_BASE[fuente]
    return round(min(0.99, base + 0.1 * max(0, corroboraciones)), 2)
