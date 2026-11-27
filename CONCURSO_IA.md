# Bitácora Oficial del Concurso de Vibe Coding — AltiplanoFlow AI

> **Temática:** Transporte en la Región Puno  
> **Horario Oficial de Commits:** 1:45 pm – 4:15 pm  
> **Cumplimiento:** Este archivo responde al requisito obligatorio establecido en `Reglas Concurso de Vibe Coding_final.pdf` (Inteligencia Artificial utilizada, Skills utilizados e Historial de Prompts).

---

## 1. Inteligencia Artificial Utilizada

- **Modelo de IA Generativa:** **Google Gemini** (modelo de razonamiento avanzado para ingeniería de software, investigación y arquitectura).
- **Entorno / Asistente Agéntico:** **Antigravity** (asistente de programación agéntico con capacidades de investigación web, lectura de documentos PDF, gestión de skills, verificación automatizada y control de versiones Git).
- **Uso Aplicado:** Investigación de la problemática local de transporte en la Región Puno, análisis crítico de viabilidad técnica, refinamiento de arquitectura híbrida hexagonal, diseño de orquestación multi-agente, generación y validación de artefactos geoespaciales (`EPSG:4326`) y documentación técnica.

---

## 2. Skills Utilizados (Organizados por Prioridad)

Todos los skills están versionados y estructurados en [`.agents/skills/`](.agents/skills/) y gobernados por el directorio maestro [`.agents/AGENTS.md`](.agents/AGENTS.md):

| Prioridad | Tier | Skill | Ubicación | Rol en el Proyecto |
| :---: | :---: | :--- | :--- | :--- |
| **P0** | Tier 1 (Core) | `puno-geo-domain` | [`.agents/skills/puno-geo-domain/SKILL.md`](.agents/skills/puno-geo-domain/SKILL.md) | Estándares `EPSG:4326`/`EPSG:32719`, bbox oficial de Puno, rutas RTU (UNAP, Alto Puno, Salcedo, Jayllihuaya), corredor `PE-3S`, Puerto Muelle, GeoJSON base y script `validate_geojson.py`. |
| **P0** | Tier 1 (Core) | `clean-fastapi-module` | [`.agents/skills/clean-fastapi-module/SKILL.md`](.agents/skills/clean-fastapi-module/SKILL.md) | Monolito Modular FastAPI en Clean Architecture (`domain/application/infrastructure/api`), errores **RFC 7807** y adaptadores duales (`real/mock`). |
| **P0** | Tier 1 (Core) | `maplibre-command-ui` | [`.agents/skills/maplibre-command-ui/SKILL.md`](.agents/skills/maplibre-command-ui/SKILL.md) | MapLibre GL JS optimizado (`source.setData()`), contraste solar **WCAG AAA**, modo oscuro antirreflejo y PWA Offline (`IndexedDB`). |
| **P1** | Tier 2 (IA/Producto) | `agent-orchestration` | [`.agents/skills/agent-orchestration/SKILL.md`](.agents/skills/agent-orchestration/SKILL.md) | Orquestación **Supervisor Router + 5 Agentes Especializados**, Tool Calling sin alucinación, circuit-breaker (<3s) y Human-in-the-Loop municipal. |
| **P1** | Tier 2 (IA/Producto) | `tourist-concierge-fair-fare` | [`.agents/skills/tourist-concierge-fair-fare/SKILL.md`](.agents/skills/tourist-concierge-fair-fare/SKILL.md) | Acceso QR sin login (`TOURIST_GUEST`), `EN/ES/PT/FR`, Tarifa Justa PEN/USD, verificación formalidad (DIRCETUR/DICAPI), Escudo Aeropuerto `PE-3S` y Ruta Anti-Soroche. |
| **P1** | Tier 2 (IA/Producto) | `multilingual-agent-eval` | [`.agents/skills/multilingual-agent-eval/SKILL.md`](.agents/skills/multilingual-agent-eval/SKILL.md) | Glosario validado de Español Andino, Quechua Collao y Aimara + protocolo de evaluación Golden Set (15 casos). |
| **P1** | Tier 2 (IA/Producto) | `ai-vision-pipeline` | [`.agents/skills/ai-vision-pipeline/SKILL.md`](.agents/skills/ai-vision-pipeline/SKILL.md) | Conteo vehicular, Índice de Congestión `0–100`, anonimización obligatoria **Ley N° 29733** y modo fallback sin GPU. |
| **P2** | Tier 3 (Calidad/Demo) | `hackathon-demo-readiness` | [`.agents/skills/hackathon-demo-readiness/SKILL.md`](.agents/skills/hackathon-demo-readiness/SKILL.md) | Auditoría de reglas del concurso, verificación técnica pre-push y guion de sustentación de 3 minutos. |

### Orquestación de Agentes Asociada
- [`.agents/AGENTS.md`](.agents/AGENTS.md) — Mapa maestro de agentes de desarrollo (`geo-architect`, `backend-engineer`, `frontend-engineer`, `qa-eval-guardian`) y su propiedad de archivos.
- [`.agents/orchestration/orchestration.yaml`](.agents/orchestration/orchestration.yaml) — Grafo declarativo Build-Time y Run-Time con compuertas de validación y circuit-breaker.
- [`.agents/orchestration/runtime_agents.md`](.agents/orchestration/runtime_agents.md) — Contratos de herramientas y guardrails del Supervisor y los 5 agentes especializados.

---

## 3. Historial de Prompts

> Registro cronológico real de las instrucciones proporcionadas durante el horario oficial del concurso (`1:45 pm – 4:15 pm`).

| # | Hora (PET) | Prompt del Participante | Acción y Resultado Obtenido |
| :-: | :---: | :--- | :--- |
| 1 | 14:09 | `revisa el pdf` | Lectura completa de `Reglas Concurso de Vibe Coding_final.pdf`, extracción de la temática (*Transporte en la Región Puno*), ventana obligatoria de commits (`1:45 pm – 4:15 pm`), requisitos de sustentación y obligatoriedad de este archivo `.md`. |
| 2 | 14:11 | `investiga que problemas existe sobre la tematica` | Investigación web contrastada sobre problemas reales de transporte en Puno: incumplimiento y recorte de rutas RTU (Alto Puno, Salcedo, Jayllihuaya), vulneración del medio pasaje universitario (UNAP — Ley N° 26271), siniestralidad en `PE-3S` y Juliaca–Arequipa, descenso del nivel del Lago Titicaca en Puerto Muelle y congestión/informalidad. |
| 3 | 14:20 | `vuelve a revisar el proyecto` | Revisión del commit base `14cc568` (`README.md`, `docs/01`–`04` y 4 skills iniciales en `.agents/skills/`), detectando brechas frente a las bases del concurso y al tiempo restante. |
| 4 | 14:22 / 14:26 | `agrega lo faltante y cumple siempre con las reglas, ademas analiza todo lo que esta actualmente y que tan viable esata` *(seguido de corrección: `primero analiza te dije que no construyas, evalua primero te dije, y propon algo`)* | Limpieza inmediata de cambios preliminares para mantener el repositorio íntegro en `14cc568`, elaboración de matriz honesta de viabilidad (<2h concurso vs. 3–12 meses en Puno) y presentación de 3 propuestas concretas (Opciones A, B y C). |
| 5 | 14:28 | `agrega las mejores y mejora la arquitectura, y reazali push, ograniza los skill mas importeante asi como las orquestaciond agentes` | Evolución de la arquitectura a un modelo **Híbrido Hexagonal con adaptadores duales** (`docs/01`–`05`), incorporación de problemática urbana UNAP/RTU/medio pasaje y nivel del Lago Titicaca, organización de las **8 skills en 3 Tiers**, creación de la **orquestación multi-agente** (`.agents/AGENTS.md`, `orchestration.yaml`, `runtime_agents.md`), creación y validación del GeoJSON de referencia + `validate_geojson.py`, redacción de `CONCURSO_IA.md`, commit y `git push` a `origin/main`. |

---

## 4. Claude Code (Anthropic) — Construcción del MVP funcional

- **Modelo:** Claude Opus 5.5 en Claude Code (app de escritorio), como orquestador y desarrollador principal.
- **Herramientas de IA intentadas:** Codex CLI 0.164 (OpenAI) no pudo usarse: la cuenta de ChatGPT rechazó todos los modelos configurados (`model_not_found`); su carril (pruebas, datos semilla, íconos) lo asumió Claude Code. Antigravity (Gemini) trabajó en paralelo en documentación y arquitectura.
- **Skills usadas:** `hackathon-1h-sprint`, `multi-agent-collab`, `clean-fastapi-module`, `puno-geo-domain`, `maplibre-command-ui`, `elevenlabs-voice`, `altiplano-design-system`, `frontend-design`, `emil-design-eng` (instalada con `npx skills add emilkowalski/skills`).
- **Bitácora detallada de cada acción:** [`docs/sprint/BITACORA.md`](docs/sprint/BITACORA.md).

| # | Hora (PET) | Prompt del Participante | Acción y Resultado Obtenido |
| :-: | :---: | :--- | :--- |
| C1 | 14:40 | `dime el estado de esta carpeta por favor` | Diagnóstico del repo: solo documentación, sin código. |
| C2 | 14:44 | `agrega los skills ... incluye a codex y eleven labs y anti gravity ...` | 5 skills nuevas (sprint 1 h, colaboración multiagente, Codex, Antigravity, ElevenLabs), `AGENTS.md` raíz, tablero y `.env.example`, alineados con `.agents/AGENTS.md`. |
| C3 | 14:49 | `revisa todo por favor jale cambios del repo remoto y respetando ello ...` | `git fetch`/`pull`; se respetó la estructura de Antigravity (roles y carpetas) sin sobrescribirla. |
| C4 | 14:51 | `como va proceder a sacar el mvp funcional ... en aprox 45 minutos ...` | Plan minuto a minuto, reparto por carriles y lista de recursos visuales. |
| C5 | 14:52 | `anota tambien una bitacora ... te dejare todo para que tu lo orquestes ...` | Construcción completa: contrato `EventoVial`, API FastAPI hexagonal (22 pruebas en verde), web Next.js + MapLibre, seeds del corredor PE-3S. |
| C6 | 15:05 | `agrega skills de diseño frontend y que los iconos y assets las genere codex ...` | Codex falló por modelo no disponible; íconos SVG propios y skill `altiplano-design-system`. |
| C7 | 15:07 | `la idea es un monitoreo real del transporte inmersivo ...` | Mapa 3D nocturno, vuelo de cámara, flota simulada sobre corredores reales, pulsos en incidentes graves. |
| C8 | 15:09 | `piensa en todos los roles ... se severo con el diseño ...` | Una pantalla, cuatro vistas por rol (municipal, pasajero, conductor, turista), cada una con una pregunta y solo sus acciones. |
| C9 | 15:13 | `en el frontend usa la skill de emils kowalsky` / `instala esto: npx skills@latest add emilkowalski/skills` | Skills instaladas y aplicadas: curvas ease-out, 150–250 ms, presión `scale(0.97)`, escalonado corto, movimiento reducido con fundido. |
| C10 | 15:23 | `este diseño es muy generico por IA, a codex dile que genere assets profesionales y realiza un rediseño profesional` | Rediseño v2: paleta de severidad distinguible, barra de mando con reloj PET, íconos en el mapa, HUD único (commit `6898b6a`). |
| C11 | 15:30 | `la idea es una solucion detallada y centrada en la ciudad de puno y juliaca` | Selector Puno / Juliaca / Corredor, datos urbanos demo, lista e indicadores por ciudad. |
| C12 | 15:38 | `el mapeo de trafico de las rutas ... acorde a las vias ... no vayan por cualquier lado` | `scripts/ajustar_rutas_osrm.py`: rutas por la red vial OSM (OSRM), verificadas sobre teselas OSM (commit `7b4e744`). |
| C13 | 15:45 | `que sea mas animado, que codex genere recursos ... 3d animado ... funcionalidades conectadas que resuelvan la problematica` | Codex (`gpt-6.1-sol`) generó 7 íconos POI; API de estado de rutas; mapa con relieve 3D, columnas por severidad, flujo animado y flota que frena en rutas afectadas. |
| C14 | 15:50 | `mejora la interaccion ... que no se vea en color oscuro ... organizacion del frontend` | Tema claro; riel por prioridad: estado de rutas → incidentes → reporte plegable; tocar una ruta la encuadra en el mapa. |
| C15 | 15:56 | `el mapa no se visualiza corrige el error` | Diagnóstico con Playwright MCP: terreno 3D dejaba la cámara bajo tierra (Puno ~3800 m); corregido (commit `8211154`). |
| C16 | 16:05 | `la funcionalidad de la municipalidad es para que planifique y optimice rutas en caso de mantenimiento y se descongestione el tráfico` | Simulación de cierre: rutas que se cortan, desvíos sugeridos y programación del cierre. |

---

*Nota: Este historial se continuará actualizando en cada commit posterior antes del cierre oficial a las **4:15 pm**.*
