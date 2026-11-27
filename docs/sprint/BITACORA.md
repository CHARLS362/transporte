# Bitácora de construcción — AltiplanoFlow AI

Registro cronológico de **cada acción** y **qué herramienta de IA** la realizó. Hora local (PET). Complementa `CONCURSO_IA.md`.

| Herramienta | Modelo / versión | Rol |
| :--- | :--- | :--- |
| Claude Code (app de escritorio) | Claude Opus 5.5 | Orquestador, backend, integración, revisión |
| Codex CLI | codex-cli 0.164.0 | Pruebas, datos semilla, revisión cruzada |
| Antigravity | Google Gemini | Documentación y arquitectura previas (commit `f310128`) |
| ElevenLabs | API / conector | Voz de alertas |
| Generación de imágenes | según disponibilidad | Recursos visuales |

| Hora | Herramienta | Acción | Resultado |
| :---: | :--- | :--- | :--- |
| 14:40 | Claude Code | Revisión del estado del repo | Solo documentación; sin `apps/`. |
| 14:44 | Claude Code | Búsqueda web: rutas de skills de Codex y Antigravity | Ambas leen `.agents/skills/`; Codex lee `AGENTS.md`. |
| 14:46 | Claude Code | Creación de skills `hackathon-1h-sprint`, `multi-agent-collab`, `codex-pair-programming`, `antigravity-workflow`, `elevenlabs-voice` | 5 skills nuevas en `.agents/skills/`. |
| 14:47 | Claude Code | Detección del commit concurrente de Antigravity (`f310128`) | Se alinean carriles con `.agents/AGENTS.md` en vez de sobrescribir. |
| 14:50 | Claude Code | `git fetch` + revisión del remoto | Local = `origin/main`. Se crean `AGENTS.md`, `CLAUDE.md`, `BOARD.md`, `.env.example`, `scripts/sync-skills.ps1`. |
| 14:53 | Claude Code | Verificación de entorno | Python 3.13, Node 22, Codex CLI 0.164, FastAPI instalados. Inicio del sprint de 45 min. |
| 14:53 | Claude Code | Commit `39d3327`/`107d35a`: skills y configuración | Subido a `origin/main`. |
| 14:54 | Claude Code | Contrato `packages/contracts/evento_vial.schema.json` v1.0 | Esquema + endpoints documentados. |
| 14:54 | Codex CLI | Encargo carril B (seeds + tests) e imágenes en segundo plano | **Falló**: argumentos de CLI y luego `model_not_found` (gpt-6.2-sol, gpt-5.x no disponibles para la cuenta). |
| 14:55 | Claude Code | API: dominio (entidades, servicios, puertos), casos de uso, repos en memoria, RFC 7807, config 12-factor | Importa y arranca. |
| 14:56 | Claude Code | Módulo voz: puerto `TextToSpeech`, adaptador ElevenLabs con caché y fallback, mock | `TTS_PROVIDER=mock|elevenlabs`. |
| 14:58 | Claude Code | Asume carril B: `data/seeds/lugares.json` (12) y `eventos_demo.json` (8, rotulados demo) | Coordenadas dentro del bbox de Puno. |
| 15:00 | Claude Code | Pruebas `test_domain_unit.py` + `test_api_contracts.py` | **22 passed**; `ruff` limpio. |
| 15:01 | Claude Code | Web Next.js + MapLibre, logo y banner SVG | `tsc` sin errores. |
| 15:03 | Claude Code (navegador integrado) | Prueba end-to-end: reporte → API → mapa | API en :8001 (puerto 8000 ocupado por otro proceso, no tocado). |
| 15:05 | Claude Code + skill `frontend-design` | Dirección visual: hitos kilométricos, riel continuo, íconos SVG propios; refactor en componentes y hooks | Clean code: 1 responsabilidad por archivo. |
| 15:07 | Claude Code | Mapa 3D nocturno, vuelo de cámara, flota simulada, pulsos | Teselas OSM con filtro noche (CARTO pedía API key). |
| 15:09 | Claude Code | Vistas por rol: municipal, pasajero, conductor, turista | Veredicto ES/EN de ruta al aeropuerto; alertas manos libres. |
| 15:13 | Claude Code | `next build` de producción | Compila: 110 kB First Load JS. |
| 15:14 | skills CLI | `npx skills add emilkowalski/skills` (pedido por el usuario) | 20 skills instaladas en `.agents/skills/`. |
| 15:15 | Claude Code | Commit `efc5832` del MVP | Subido. |
| 15:16 | Claude Code + skill `emil-design-eng` | Revisión de movimiento: hover con `pointer: fine`, escalonado, movimiento reducido con fundido | Aplicado. |
| 15:23 | Usuario | Revisión visual en Chrome: "diseño muy genérico" | Diagnóstico: severidades indistinguibles, corredores arcoíris, marcadores sin significado, tarjetas sobre ilustración. |
| 15:24 | Codex CLI | Reintento para generar assets | **Falló** otra vez: `~/.codex/config.toml` usa `gpt-6.2-sol`, no disponible para la cuenta. No se modificó la config global del usuario. |
| 15:25 | Claude Code | Rediseño v2: paleta de severidad distinguible, barra de mando con reloj PET, íconos de incidente dentro del mapa, corredores por categoría, HUD único, asset topográfico procedural (`topo.svg`) | `tsc` sin errores. |
