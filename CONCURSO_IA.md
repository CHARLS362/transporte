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

*Nota: Este historial se continuará actualizando en cada commit posterior antes del cierre oficial a las **4:15 pm**.*
