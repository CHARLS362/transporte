"""Casos de uso del módulo eventos. Orquestan dominio y puertos; no conocen HTTP."""

from __future__ import annotations

import uuid
from collections import Counter
from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime

from ..domain.entities import Estado, EventoVial, Fuente, Origen
from ..domain.ports import EventoRepository, LugarRepository
from ..domain.services import calcular_confianza, clasificar_reporte, resolver_lugar

# Centro de Puno: ubicación por defecto si el reporte no menciona un lugar conocido.
_PUNO_CENTRO = ("Puno (ubicación aproximada)", -15.8402, -70.0219)
_RADIO_CORROBORACION_GRADOS = 0.02  # ~2 km


class EventoNoEncontradoError(LookupError):
    pass


@dataclass(frozen=True, slots=True)
class Resumen:
    activos: int
    por_severidad: dict[str, int]
    por_tipo: dict[str, int]
    ultimo_evento_en: datetime | None


class ServicioEventos:
    def __init__(
        self,
        eventos: EventoRepository,
        lugares: LugarRepository,
        ahora: Callable[[], datetime] = lambda: datetime.now(UTC),
    ) -> None:
        self._eventos = eventos
        self._lugares = lugares
        self._ahora = ahora

    def listar(self, solo_activos: bool = False) -> list[EventoVial]:
        return sorted(self._eventos.listar(solo_activos), key=lambda e: e.creado_en, reverse=True)

    def obtener(self, evento_id: str) -> EventoVial:
        evento = self._eventos.obtener(evento_id)
        if evento is None:
            raise EventoNoEncontradoError(evento_id)
        return evento

    def reportar(self, texto: str, fuente: Fuente = Fuente.CIUDADANO, lugar_id: str | None = None) -> EventoVial:
        tipo, severidad = clasificar_reporte(texto)
        lugar = resolver_lugar(texto, self._lugares.listar(), lugar_id)
        nombre, lat, lon = (lugar.nombre, lugar.lat, lugar.lon) if lugar else _PUNO_CENTRO
        corroboraciones = sum(
            1
            for e in self._eventos.listar(solo_activos=True)
            if e.tipo == tipo
            and abs(e.lat - lat) <= _RADIO_CORROBORACION_GRADOS
            and abs(e.lon - lon) <= _RADIO_CORROBORACION_GRADOS
        )
        evento = EventoVial(
            id=str(uuid.uuid4()),
            tipo=tipo,
            severidad=severidad,
            descripcion=texto.strip(),
            lugar=nombre,
            lat=lat,
            lon=lon,
            corredor_id=lugar.corredor_id if lugar else None,
            fuente=fuente,
            confianza=calcular_confianza(fuente, corroboraciones),
            estado=Estado.ACTIVO,
            origen=Origen.REAL,
            creado_en=self._ahora(),
        )
        self._eventos.guardar(evento)
        return evento

    def resolver(self, evento_id: str) -> EventoVial:
        evento = self.obtener(evento_id).resolver()
        self._eventos.guardar(evento)
        return evento

    def resumen(self) -> Resumen:
        activos = self._eventos.listar(solo_activos=True)
        return Resumen(
            activos=len(activos),
            por_severidad=dict(Counter(e.severidad.value for e in activos)),
            por_tipo=dict(Counter(e.tipo.value for e in activos)),
            ultimo_evento_en=max((e.creado_en for e in activos), default=None),
        )
