"""Composición de la aplicación (raíz de composición): aquí se eligen los adaptadores."""

from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import Settings
from .modules.eventos.api.router import router as eventos_router
from .modules.eventos.application.use_cases import ServicioEventos
from .modules.eventos.infrastructure.repositories import (
    EventoRepositoryMemoria,
    LugarRepositoryMemoria,
    cargar_capas_rutas,
    cargar_eventos,
    cargar_lugares,
)
from .modules.voz.application.leer_alerta import LeerAlerta
from .modules.voz.domain.ports import TextToSpeech
from .modules.voz.infrastructure.tts import ElevenLabsTTS, MockTTS
from .shared.errors import registrar_manejadores

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
log = logging.getLogger("altiplanoflow")


def _crear_tts(s: Settings) -> TextToSpeech:
    if s.tts_provider == "elevenlabs" and s.elevenlabs_api_key and s.elevenlabs_voice_id:
        return ElevenLabsTTS(s.elevenlabs_api_key, s.elevenlabs_voice_id, s.elevenlabs_model, s.audio_cache_dir)
    if s.tts_provider == "elevenlabs":
        log.warning("TTS_PROVIDER=elevenlabs sin ELEVENLABS_API_KEY/VOICE_ID: se usa modo mock")
    return MockTTS()


def create_app(settings: Settings | None = None) -> FastAPI:
    s = settings or Settings.from_env()
    app = FastAPI(
        title="AltiplanoFlow AI — Estado Vial Puno",
        version=s.version,
        description="API de eventos viales verificados de la Región Puno. Datos de seed rotulados como demostración.",
    )
    app.add_middleware(CORSMiddleware, allow_origins=list(s.cors_origins), allow_methods=["GET", "POST"],
                       allow_headers=["Content-Type"])
    registrar_manejadores(app)

    lugares = LugarRepositoryMemoria(cargar_lugares(s.seeds_dir))
    eventos = EventoRepositoryMemoria(cargar_eventos(s.seeds_dir))
    tts = _crear_tts(s)
    app.state.lugares = lugares
    app.state.servicio_eventos = ServicioEventos(eventos, lugares)
    app.state.leer_alerta = LeerAlerta(tts)
    app.state.corredores = cargar_capas_rutas(s.corredores_path, s.seeds_dir)
    log.info("API lista: %d eventos seed, %d lugares, TTS=%s", len(eventos.listar()), len(lugares.listar()), tts.nombre)

    @app.get("/health", tags=["sistema"])
    def health() -> dict:
        return {"status": "ok", "version": s.version,
                "providers": {"ai": s.ai_provider, "tts": tts.nombre}}

    app.include_router(eventos_router)
    return app


app = create_app()
