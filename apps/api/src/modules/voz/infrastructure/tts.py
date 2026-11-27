"""Adaptadores de TextToSpeech: ElevenLabs (real) y mock (voz del navegador)."""

from __future__ import annotations

import hashlib
import logging
from pathlib import Path

import httpx

log = logging.getLogger(__name__)

_ELEVENLABS_URL = "https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"


class MockTTS:
    """Sin red: la web usa speechSynthesis del navegador (HTTP 204)."""

    nombre = "mock"

    def sintetizar(self, texto: str, idioma: str = "es") -> bytes | None:
        return None


class ElevenLabsTTS:
    """Llama a ElevenLabs con timeout y caché en disco; ante cualquier fallo devuelve None (fallback)."""

    nombre = "elevenlabs"

    def __init__(self, api_key: str, voice_id: str, model_id: str, cache_dir: Path, timeout_s: float = 5.0) -> None:
        self._api_key = api_key
        self._voice_id = voice_id
        self._model_id = model_id
        self._cache_dir = cache_dir
        self._timeout_s = timeout_s

    def _ruta_cache(self, texto: str) -> Path:
        clave = hashlib.sha256(f"{self._voice_id}|{self._model_id}|{texto}".encode()).hexdigest()[:24]
        return self._cache_dir / f"{clave}.mp3"

    def sintetizar(self, texto: str, idioma: str = "es") -> bytes | None:
        cache = self._ruta_cache(texto)
        if cache.exists():
            return cache.read_bytes()
        try:
            resp = httpx.post(
                _ELEVENLABS_URL.format(voice_id=self._voice_id),
                headers={"xi-api-key": self._api_key, "accept": "audio/mpeg"},
                json={"text": texto, "model_id": self._model_id},
                params={"output_format": "mp3_44100_128"},
                timeout=self._timeout_s,
            )
            resp.raise_for_status()
        except httpx.HTTPError as exc:  # red, cuota o key inválida → fallback a voz del navegador
            log.warning("ElevenLabs no disponible (%s); se usa fallback del navegador", type(exc).__name__)
            return None
        self._cache_dir.mkdir(parents=True, exist_ok=True)
        cache.write_bytes(resp.content)
        return resp.content
