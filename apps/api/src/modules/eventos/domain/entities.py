"""Entidades del dominio vial. Solo biblioteca estándar: sin frameworks ni SDKs."""

from __future__ import annotations

from dataclasses import dataclass, field, replace
from datetime import datetime
from enum import StrEnum

# Bounding box de la Región Puno (EPSG:4326), igual al contrato.
LAT_MIN, LAT_MAX = -17.5, -13.0
LON_MIN, LON_MAX = -71.2, -68.8


class TipoEvento(StrEnum):
    BLOQUEO = "bloqueo"
    ACCIDENTE = "accidente"
    GRANIZO = "granizo"
    NEBLINA = "neblina"
    HELADA = "helada"
    OBRA = "obra"
    CONGESTION = "congestion"
    OTRO = "otro"


class Severidad(StrEnum):
    BAJA = "baja"
    MEDIA = "media"
    ALTA = "alta"
    CRITICA = "critica"


class Fuente(StrEnum):
    CIUDADANO = "ciudadano"
    OPERADOR = "operador"
    CAMARA = "camara"
    CLIMA = "clima"


class Estado(StrEnum):
    ACTIVO = "activo"
    RESUELTO = "resuelto"


class Origen(StrEnum):
    DEMOSTRACION = "demostracion"
    REAL = "real"


class FueraDeRegionError(ValueError):
    """La coordenada no pertenece a la Región Puno."""


def validar_coordenada(lat: float, lon: float) -> None:
    if not (LAT_MIN <= lat <= LAT_MAX and LON_MIN <= lon <= LON_MAX):
        raise FueraDeRegionError(f"Coordenada fuera de la Región Puno: {lat}, {lon}")


@dataclass(frozen=True, slots=True)
class Lugar:
    id: str
    nombre: str
    lat: float
    lon: float
    corredor_id: str | None = None
    alias: tuple[str, ...] = field(default_factory=tuple)

    def __post_init__(self) -> None:
        validar_coordenada(self.lat, self.lon)


@dataclass(frozen=True, slots=True)
class EventoVial:
    id: str
    tipo: TipoEvento
    severidad: Severidad
    descripcion: str
    lugar: str
    lat: float
    lon: float
    fuente: Fuente
    confianza: float
    estado: Estado
    origen: Origen
    creado_en: datetime
    corredor_id: str | None = None

    def __post_init__(self) -> None:
        validar_coordenada(self.lat, self.lon)
        if not 0.0 <= self.confianza <= 1.0:
            raise ValueError("La confianza debe estar entre 0 y 1")

    def resolver(self) -> EventoVial:
        return replace(self, estado=Estado.RESUELTO)

    @property
    def activo(self) -> bool:
        return self.estado is Estado.ACTIVO
