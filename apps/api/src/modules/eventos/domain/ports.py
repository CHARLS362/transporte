"""Puertos (interfaces) que la infraestructura implementa."""

from __future__ import annotations

from typing import Protocol

from .entities import EventoVial, Lugar


class EventoRepository(Protocol):
    def listar(self, solo_activos: bool = False) -> list[EventoVial]: ...
    def obtener(self, evento_id: str) -> EventoVial | None: ...
    def guardar(self, evento: EventoVial) -> None: ...


class LugarRepository(Protocol):
    def listar(self) -> list[Lugar]: ...

