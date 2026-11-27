"""Configuración desde variables de entorno (12-factor). Sin secretos por defecto."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

_REPO = Path(__file__).resolve().parents[3]


def _cargar_dotenv(ruta: Path) -> None:
    """Carga .env si existe, sin pisar variables ya definidas (sin dependencias externas)."""
    if not ruta.exists():
        return
    for linea in ruta.read_text(encoding="utf-8").splitlines():
        linea = linea.split("#", 1)[0].strip()
        if "=" in linea:
            clave, valor = (p.strip() for p in linea.split("=", 1))
            os.environ.setdefault(clave, valor)


@dataclass(frozen=True, slots=True)
class Settings:
    version: str
    ai_provider: str
    tts_provider: str
    elevenlabs_api_key: str
    elevenlabs_voice_id: str
    elevenlabs_model: str
    seeds_dir: Path
    corredores_path: Path
    audio_cache_dir: Path
    cors_origins: tuple[str, ...]

    @classmethod
    def from_env(cls) -> Settings:
        _cargar_dotenv(_REPO / ".env")
        env = os.environ.get
        return cls(
            version="1.0.0",
            ai_provider=env("AI_PROVIDER", "mock"),
            tts_provider=env("TTS_PROVIDER", "mock"),
            elevenlabs_api_key=env("ELEVENLABS_API_KEY", ""),
            elevenlabs_voice_id=env("ELEVENLABS_VOICE_ID", ""),
            elevenlabs_model=env("ELEVENLABS_TTS_MODEL", "eleven_flash_v2_5"),
            seeds_dir=Path(env("SEEDS_DIR", str(_REPO / "data" / "seeds"))),
            corredores_path=Path(env("CORREDORES_PATH", str(
                _REPO / ".agents" / "skills" / "puno-geo-domain" / "references" / "corredores_puno.geojson"))),
            audio_cache_dir=Path(env("AUDIO_CACHE_DIR", str(_REPO / "data" / "cache" / "audio"))),
            cors_origins=tuple(o.strip() for o in env("CORS_ORIGINS", "http://localhost:3000").split(",") if o.strip()),
        )
