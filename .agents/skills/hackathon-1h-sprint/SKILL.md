---
name: hackathon-1h-sprint
description: Plan de ejecución de 60 minutos para construir y presentar AltiplanoFlow AI en una hackatón de 1 hora con varios agentes en paralelo (Claude Code, Codex, Antigravity) y voz de ElevenLabs. Define el corte de alcance, los bloques de tiempo, el reparto de carriles y la definición de terminado. Usar al iniciar la hackatón, al decidir qué recortar o cuando se pregunte "qué hacemos ahora" durante el sprint.
---

# Sprint de 1 hora — AltiplanoFlow AI

> Ventana oficial de commits: **1:45 pm – 4:15 pm** (`CONCURSO_IA.md`). Si queda **≤ 1 hora**, este corte manda sobre `docs/05_viabilidad_y_orquestacion_agentes.md`: lo que no esté aquí es *roadmap* y se menciona solo en el pitch. Roles y dueños de carpeta: `.agents/AGENTS.md`.

## 1. El corte: un ciclo cerrado y nada más

**Historia única de la demo:**
> Un conductor reporta "bloqueo en el puente de Juliaca" → la API lo convierte en un `EventoVial` → aparece en el mapa del dashboard en < 5 s → el sistema lee la alerta en voz alta (ElevenLabs) para los conductores de la ruta.

| Entra (MVP 1 h) | Queda fuera (roadmap, solo se nombra) |
| :--- | :--- |
| `POST /eventos` (texto) + `GET /eventos` + `GET /health` | PostGIS, Redis, OSRM, docker compose |
| Extractor de reporte → `EventoVial` con `AI_PROVIDER=mock` (reglas + palabras clave) | LLM real (solo si sobra tiempo, detrás del mismo puerto) |
| Repositorio en memoria detrás de un puerto (`EventoRepository`) | Persistencia real |
| Mapa MapLibre centrado en Puno–Juliaca + lista de eventos (polling 2 s) | WebSockets, PWA offline, Deck.gl |
| Alerta hablada: `TTS_PROVIDER=elevenlabs` con respaldo `mock` (audio pregrabado / `speechSynthesis`) | ASR en quechua/aimara, Telegram |
| 8–12 puntos semilla del corredor PE-3S **rotulados "demostración"** | GTFS completo, visión YOLO |

Regla de corte: **si a los 35 min algo no funciona de punta a punta, se elimina, no se arregla.**

## 2. Reloj (T = minutos desde el inicio)

| T | Bloque | Salida obligatoria |
| :--- | :--- | :--- |
| 0–5 | **Arranque** (Claude orquesta) | `packages/contracts/evento_vial.schema.json` + ejemplo, `docs/sprint/BOARD.md` con carriles asignados, `.env.example`. |
| 5–30 | **Construcción en paralelo** (3 carriles, ver §3) | Cada carril con su parte corriendo localmente y un commit. |
| 30–38 | **Integración** | Web llama a la API real; reporte → mapa funciona 3 veces seguidas. |
| 38–45 | **Voz + pulido** | Botón "Escuchar alerta" con ElevenLabs y respaldo mock; rótulo "Datos de demostración". |
| 45–50 | **Congelar + revisar** | `/code-review` (Claude) + revisión cruzada de Codex. Solo correcciones. `git tag demo-1h`. |
| 50–60 | **Pitch** | Guion de 3 min ensayado 1 vez cronometrado; capturas de respaldo en `docs/sprint/capturas/`. |

## 3. Carriles (un dueño por carpeta)

Cada herramienta asume uno o más roles de `.agents/AGENTS.md` y respeta su propiedad de archivos:

| Carril | Herramienta | Rol(es) en `.agents/AGENTS.md` | Carpetas que escribe | Entrega |
| :--- | :--- | :--- | :--- | :--- |
| **A · API + contrato + voz** | Claude Code | `backend-engineer` | `packages/contracts/`, `apps/api/src/`, `docs/sprint/` | FastAPI con módulo `eventos` en Clean Architecture + puerto de voz. |
| **B · Pruebas + datos** | Codex | `qa-eval-guardian` (tests), `geo-architect` | `apps/api/tests/`, `data/seeds/`, `scripts/` | Pytest contra el contrato, seed del corredor PE-3S validado con `validate_geojson.py`. |
| **C · Frontend + bitácora** | Antigravity | `frontend-engineer`, dueño de `CONCURSO_IA.md` | `apps/web/`, `CONCURSO_IA.md` | Next.js + MapLibre (una vista), verificada con su navegador. |
| **Voz** (transversal) | ElevenLabs (vía carril A) | — | `apps/api/src/modules/voz/`, `data/seeds/audio/` | Puerto `TextToSpeech` + adaptadores `elevenlabs` y `mock`. |

**Bitácora obligatoria:** cada herramienta envía a Antigravity (o anota en el tablero) sus prompts con hora para `CONCURSO_IA.md`. Sin bitácora no hay sustentación válida.

Detalles de cada herramienta: skills `codex-pair-programming`, `antigravity-workflow`, `elevenlabs-voice`. Reglas de coordinación: `multi-agent-collab`.

## 4. Stack mínimo (fijar versiones al instalar, no en docs)
- **API:** Python 3.11+, FastAPI, Pydantic, Uvicorn, pytest, ruff. Estructura `domain/ application/ infrastructure/ api/` (skill `clean-fastapi-module`).
- **Web:** Next.js (App Router, TypeScript), `maplibre-gl`, estilo de mapa gratuito sin key (p. ej. tiles de OpenStreetMap vía estilo público o un estilo raster OSM). Sin login.
- **Config:** `.env` (ignorado por git) con `AI_PROVIDER=mock`, `TTS_PROVIDER=mock|elevenlabs`, `ELEVENLABS_API_KEY`, `NEXT_PUBLIC_API_URL=http://localhost:8000`.

## 5. Skills de Claude Code que se usan en el sprint (ya instaladas)
| Momento | Skill / comando | Para qué |
| :--- | :--- | :--- |
| T0 | `engineering:system-design` (rápido, 2 min) | Validar el contrato `EventoVial` y los puertos. |
| T5–30 | `clean-fastapi-module`, `puno-geo-domain` | Estructura del módulo y coordenadas válidas (EPSG:4326, bbox de Puno). |
| T5–30 | `frontend-design:frontend-design`, `maplibre-command-ui` | Guía visual que Antigravity también lee. |
| T30–38 | `run` | Levantar la app y comprobar el ciclo en el navegador integrado. |
| T45 | `/code-review` + `codex:rescue` (segunda opinión) | Revisión antes de congelar. |
| T45 | `simplify` (solo si sobra tiempo) | Limpiar sin cambiar comportamiento. |
| T50 | `hackathon-demo-readiness` (versión corta) | Checklist del plan B. |

## 6. Definición de terminado (se verifica, no se supone)
- [ ] `uvicorn` levanta y `GET /health` → 200.
- [ ] `pytest` en verde (Codex) y `ruff check` sin errores.
- [ ] Reporte desde la web aparece en el mapa en < 5 s (medido 3 veces, anotado en `BOARD.md`).
- [ ] La alerta suena con `TTS_PROVIDER=elevenlabs` **y** con `TTS_PROVIDER=mock` sin internet.
- [ ] Ninguna clave en el repo (`git grep -n "sk_\|xi-api-key"` vacío fuera de `.env.example`).
- [ ] La interfaz muestra "Datos de demostración".
- [ ] `domain/` sin imports de FastAPI/Pydantic/SDKs (`ca_scan` o revisión manual).

## 7. Guion de 3 minutos
1. **Problema (30 s):** bloqueos y clima en el corredor Puno–Juliaca–Aeropuerto; la información llega tarde y solo en español.
2. **Demo en vivo (90 s):** reportar → aparece en el mapa → se escucha la alerta.
3. **Cómo está hecho (30 s):** Clean Architecture, proveedores mockeables, construido por 3 agentes en paralelo en 1 hora.
4. **Siguiente paso (30 s):** roadmap (voz en quechua/aimara **tras evaluarlo con hablantes**, cámaras, GTFS de combis). Sin cifras de impacto inventadas.
