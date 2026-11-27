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
| 15:30 | Usuario | Pedido: "solución detallada y centrada en la ciudad de Puno y Juliaca" | Se pasa de vista regional a dos ciudades. |
| 15:31 | Claude Code | Datos urbanos: 7 lugares y 6 eventos demo (Mercado Central, Av. El Sol, Alto Puno; Túpac Amaru, Circunvalación, salida a Arequipa) y `rutas_urbanas_juliaca.geojson` (JUL-A, JUL-B, trazado referencial) | 19 lugares, 14 eventos; todo `origen=demostracion`. |
| 15:33 | Claude Code | API: `/api/v1/corredores` fusiona `data/seeds/rutas_*.geojson` sin duplicar ids; prueba nueva | **23 passed**; `ruff` limpio. |
| 15:36 | Claude Code + skill `emil-design-eng` | Web: selector Puno / Juliaca / Corredor PE-3S; cámara a escala de calle; lista, indicadores y lugares del formulario filtrados por ciudad | `tsc` sin errores; verificado en el navegador integrado (Juliaca: 5 eventos, 2 graves, 2 bloqueos). Capas del mapa sin verificar (panel oculto). |
| 15:37 | Claude Code | Falsa alarma de hora: `date` de Git Bash en Windows ignora `TZ=America/Lima` y mostró UTC (20:35) | Hora real 15:37 PET, dentro de la ventana; se usa la hora de PowerShell. |
| 15:38 | Usuario | Pedido: "el tráfico de las rutas debe ir por las vías del mapa, no por cualquier lado" | Diagnóstico: corredores eran rectas entre 5–7 hitos; cruzaban manzanas. |
| 15:40 | Claude Code | `scripts/ajustar_rutas_osrm.py`: enruta cada ruta vial por la red OSM (OSRM) entre hitos de control, elimina idas y vueltas cortas, descarta desvíos > 1.9× y guarda `hitos` para ser repetible | `data/seeds/rutas_viales.geojson` (7 rutas, 108–1360 vértices); rutas de Juliaca ajustadas; la lacustre se deja por agua. |
| 15:43 | Claude Code | API: las rutas ajustadas reemplazan por id a las rectas de referencia; flota con búsqueda binaria sobre rutas largas | **24 passed**; `tsc` sin errores. |
| 15:44 | Claude Code | Verificación visual: trazos superpuestos sobre teselas OSM de Puno y Juliaca | PE-3S coincide con la carretera (Av. El Sol, Av. El Ejército); rutas urbanas sobre avenidas. |
| 15:45 | Codex CLI | Diagnóstico: la cuenta acepta `gpt-6.1-sol` (la config global apunta a `gpt-6.2-sol`, no disponible) | Codex genera íconos POI en `apps/web/public/assets/poi/` (en curso). |
| 15:47 | Claude Code | API: estado de rutas (`GET /api/v1/rutas/estado`): fluida / lenta / interrumpida según incidentes a < 120 m (urbano) o < 400 m (interurbano) | **26 passed**. |
| 15:48 | Codex CLI (`gpt-6.1-sol`) | 7 íconos POI (terminal, aeropuerto, muelle, paradero, mercado, mirador, hospital) en `apps/web/public/assets/poi/` | Revisados por Claude Code: SVG válidos, sin scripts ni enlaces externos. |
| 15:50 | Claude Code | Mapa 3D animado: relieve Terrarium + sombreado, cielo, columnas 3D por severidad que laten, flujo animado sobre rutas, rutas coloreadas por estado, POIs con íconos de Codex, flota que frena en rutas lentas | `tsc` sin errores. |
| 15:52 | Usuario | "Que no se vea oscuro; mejor organización para interactuar con la información" | Tema claro y riel reorganizado. |
| 15:54 | Claude Code + skills `emil-design-eng`, `frontend-design` | Tema claro; riel: estado de rutas → incidentes → reporte plegable; selección de ruta encuadra y resalta en el mapa | Verificado en navegador integrado: fondo claro, 7 rutas de Puno con estado, selección RTU-02 OK. Capas 3D sin verificar (panel oculto). |
| 15:56 | Usuario | Captura en Chrome: "el mapa no se visualiza" | Mapa en blanco, 0 vehículos, sin rutas. |
| 15:57 | Claude Code + Playwright MCP | Diagnóstico en navegador aparte: con `setTerrain` (Puno ~3800 m × 1.35) la cámara a escala de calle queda bajo el terreno → mapa en blanco; las rutas faltaban porque la página abrió durante el reinicio de la API y no reintentaba | Se quita la elevación 3D (queda el sombreado de relieve); lugares y corredores se reintentan cada ciclo. Verificado con captura: mapa, rutas por estado, columnas, 33 vehículos y POIs visibles. |
| 16:05 | Usuario | "La municipalidad debe planificar y optimizar rutas cuando manda tramos a mantenimiento, para descongestionar" | Nueva función de planificación. |
| 16:08 | Claude Code | API `GET /api/v1/planificacion/cierre?lugar_id=` (simula cierre sin modificar datos: rutas que se cortan antes→después y desvíos libres a ≤ 1,5 km); panel "Planificar mantenimiento" con "Simular cierre" y "Programar cierre" (publica la obra y recalcula todo) | **27 passed**; `tsc` OK; verificado con Playwright (Mercado Central: 2 rutas cortadas, 5 desvíos). |
