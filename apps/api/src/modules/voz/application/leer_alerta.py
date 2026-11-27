"""Caso de uso: convertir un EventoVial en una alerta hablada breve para conductores."""

from __future__ import annotations

from ...eventos.domain.entities import EventoVial, Severidad, TipoEvento
from ..domain.ports import TextToSpeech

_FRASE_TIPO: dict[TipoEvento, str] = {
    TipoEvento.BLOQUEO: "bloqueo de vía",
    TipoEvento.ACCIDENTE: "accidente de tránsito",
    TipoEvento.GRANIZO: "granizada",
    TipoEvento.NEBLINA: "neblina con baja visibilidad",
    TipoEvento.HELADA: "helada en la pista",
    TipoEvento.OBRA: "trabajos en la vía",
    TipoEvento.CONGESTION: "congestión vehicular",
    TipoEvento.OTRO: "incidente reportado",
}

_CONSEJO: dict[TipoEvento, str] = {
    TipoEvento.BLOQUEO: "Busque una ruta alterna.",
    TipoEvento.ACCIDENTE: "Reduzca la velocidad y dé paso a emergencias.",
    TipoEvento.GRANIZO: "Reduzca la velocidad y encienda luces.",
    TipoEvento.NEBLINA: "Encienda luces bajas y mantenga distancia.",
    TipoEvento.HELADA: "Evite frenar de golpe.",
    TipoEvento.OBRA: "Siga las indicaciones del personal.",
    TipoEvento.CONGESTION: "Considere salir con anticipación.",
    TipoEvento.OTRO: "Conduzca con precaución.",
}


def texto_alerta(evento: EventoVial) -> str:
    inicio = "Alerta urgente" if evento.severidad in (Severidad.ALTA, Severidad.CRITICA) else "Atención"
    return f"{inicio}: {_FRASE_TIPO[evento.tipo]} en {evento.lugar}. {_CONSEJO[evento.tipo]}"


class LeerAlerta:
    def __init__(self, tts: TextToSpeech) -> None:
        self._tts = tts

    def texto(self, evento: EventoVial) -> str:
        return texto_alerta(evento)

    def audio(self, evento: EventoVial) -> bytes | None:
        return self._tts.sintetizar(texto_alerta(evento), "es")
