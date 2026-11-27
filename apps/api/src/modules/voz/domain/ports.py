"""Puerto de síntesis de voz. El dominio no conoce ElevenLabs ni HTTP."""

from __future__ import annotations

from typing import Protocol


class TextToSpeech(Protocol):
    nombre: str

    def sintetizar(self, texto: str, idioma: str = "es") -> bytes | None:
        """Devuelve audio MP3, o None si el proveedor delega la voz al navegador."""
        ...
