---
name: elevenlabs-voice
description: Integración de ElevenLabs en AltiplanoFlow AI - alertas habladas (texto a voz) y transcripción opcional de reportes, detrás de un puerto con modo mock, manejo seguro de la API key, caché de audios de demo y límites de idioma. Usar al trabajar en apps/api/src/modules/voz, al generar audios de demo en data/seeds/audio o al preparar la voz del pitch.
---

# Voz con ElevenLabs

## 1. Arquitectura (Clean Architecture, siempre mockeable)
```
domain/      TextToSpeech (Protocol): sintetizar(texto, idioma) -> bytes
application/ LeerAlerta(evento_id): arma el texto de la alerta y llama al puerto
infrastructure/
  elevenlabs_tts.py   adaptador HTTP (httpx)
  mock_tts.py         devuelve un mp3 pregrabado de data/seeds/audio/ o 204 (la web usa speechSynthesis)
api/         GET /eventos/{id}/alerta.mp3
```
Selección por `TTS_PROVIDER=mock|elevenlabs`. **El dominio no importa httpx ni el SDK.**

## 2. API (verificar contra la documentación oficial al implementar)
- Texto a voz: `POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}` con cabecera `xi-api-key`, cuerpo `{"text": "...", "model_id": "eleven_flash_v2_5"}`; responde audio (mp3).
  - `eleven_flash_v2_5`: baja latencia, para alertas en vivo. `eleven_multilingual_v2`: más calidad, para el audio del pitch.
- Voz a texto (opcional, solo si sobra tiempo): `POST https://api.elevenlabs.io/v1/speech-to-text` (multipart, `model_id` de Scribe). Detrás de un puerto `SpeechToText` con `ASR_PROVIDER=mock`.
- Timeout de 5 s; si falla o no hay key → caer a `mock` y registrar el motivo (sin la key en el log).

## 3. Seguridad y privacidad
- `ELEVENLABS_API_KEY` solo en `.env` del backend. **Nunca** `NEXT_PUBLIC_*`, nunca en el navegador, nunca en commits. `.env.example` lleva el nombre de la variable vacía.
- Ley N° 29733: no persistir audios crudos de usuarios. Solo se guardan los audios **sintéticos** de demo.
- Los audios sintéticos se rotulan como voz generada por IA en el pitch.

## 4. Idiomas — sin promesas falsas
- Alertas en **español** (y en inglés para el modo turista).
- **No** anunciar voz en quechua ni aimara: no está validada. Si el pitch lo menciona, es *roadmap condicionado al Golden Set con hablantes de Puno* (skill `multilingual-agent-eval`).

## 5. Audios de demo (respaldo sin internet)
En T=38–45 generar y guardar en `data/seeds/audio/`:
- `alerta_bloqueo_puente_juliaca.mp3` — "Atención: bloqueo en el puente de Juliaca. Use la vía alterna por ..."
- `alerta_granizo_pe3s.mp3` — "Precaución: granizo en la carretera Puno–Juliaca, reduzca la velocidad."

Formas de generarlos:
1. Desde Claude Code con el conector de ElevenLabs (herramientas de voz: listar voces → generar voz). **Consume créditos**: generar una vez, no repetir para "reintentar".
2. Con el adaptador `elevenlabs_tts.py` y un script `scripts/generar_audios_demo.py`.

## 6. Elegir voz
Listar voces disponibles y elegir una voz clara en español latinoamericano; anotar el `voice_id` en `.env` (`ELEVENLABS_VOICE_ID`), no en el código.

## 7. Fuera del sprint de 1 hora
ElevenLabs Agents (agente conversacional por teléfono/web) es *roadmap*: se menciona, no se construye.
