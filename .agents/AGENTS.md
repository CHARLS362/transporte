# Directorio Maestro de Agentes, Skills y Orquestación — AltiplanoFlow AI

Este documento gobierna cómo se coordinan **todos los agentes** y en qué orden prioritario cargan las skills de `.agents/skills/` durante el desarrollo (**Build-Time**) y durante la operación del producto (**Run-Time**).

---

## 1. Matriz de Prioridad de Skills (`.agents/skills/`)

| Prioridad | Tier | Skill | Obligatoria para |
| :---: | :---: | :--- | :--- |
| **P0** | Tier 1 | [`puno-geo-domain`](skills/puno-geo-domain/SKILL.md) | Todo trabajo con mapas, coordenadas, rutas RTU, semillas o PostGIS. |
| **P0** | Tier 1 | [`clean-fastapi-module`](skills/clean-fastapi-module/SKILL.md) | Todo módulo, endpoint, puerto o test en `apps/api/`. |
| **P0** | Tier 1 | [`maplibre-command-ui`](skills/maplibre-command-ui/SKILL.md) | Toda vista, mapa MapLibre, componente accesible o PWA en `apps/web/`. |
| **P1** | Tier 2 | [`agent-orchestration`](skills/agent-orchestration/SKILL.md) | Orquestador IA, delegación de agentes, Tool Calling y guardrails. |
| **P1** | Tier 2 | [`tourist-concierge-fair-fare`](skills/tourist-concierge-fair-fare/SKILL.md) | Módulo turístico QR, Tarifa Justa, formalidad, Puerto Muelle y Anti-Soroche. |
| **P1** | Tier 2 | [`multilingual-agent-eval`](skills/multilingual-agent-eval/SKILL.md) | Prompts, glosario `ES/QU/AY/EN/PT/FR` y Golden Set de 15 evals. |
| **P1** | Tier 2 | [`ai-vision-pipeline`](skills/ai-vision-pipeline/SKILL.md) | Conteo vehicular, congestión 0–100 y privacidad Ley N° 29733. |
| **P2** | Tier 3 | [`hackathon-demo-readiness`](skills/hackathon-demo-readiness/SKILL.md) | Validación final, `CONCURSO_IA.md`, ventana de commits y demo de 3 min. |

---

## 2. Agentes de Desarrollo (Build-Time Pipeline)

Cada agente tiene propiedad exclusiva de carpetas para permitir ejecución ordenada o en paralelo sin conflictos:

| Agente de Desarrollo | Skills que Carga | Propiedad de Archivos | Entregable / Handoff |
| :--- | :--- | :--- | :--- |
| **`geo-architect`** | `puno-geo-domain` | `data/seeds/`, `.agents/skills/puno-geo-domain/` | GeoJSON validado con `validate_geojson.py` (0 errores). |
| **`backend-engineer`** | `clean-fastapi-module`, `puno-geo-domain`, `agent-orchestration`, `ai-vision-pipeline` | `apps/api/src/`, `packages/contracts/` | API FastAPI hexagonal + WebSocket + `openapi.json` exportado. |
| **`frontend-engineer`** | `maplibre-command-ui`, `puno-geo-domain`, `tourist-concierge-fair-fare` | `apps/web/` | 4 portales (`/municipal`, `/pasajero`, `/conductor`, `/turista`) + PWA Offline. |
| **`qa-eval-guardian`** | `multilingual-agent-eval`, `hackathon-demo-readiness` | `apps/api/tests/`, `CONCURSO_IA.md`, `.github/workflows/` | `pytest` + 15 evals en verde + `typecheck` + auditoría pre-push (<4:15 pm). |

---

## 3. Agentes de Producto (Run-Time Multi-Agente)

El motor IA en tiempo de ejecución implementa un patrón **Supervisor Router → 5 Agentes Especializados** documentado en detalle en:
- **[`orchestration/orchestration.yaml`](orchestration/orchestration.yaml)** — Definición declarativa de pipelines, triggers, herramientas y circuit-breaker.
- **[`orchestration/runtime_agents.md`](orchestration/runtime_agents.md)** — Contratos de entrada/salida, políticas anti-alucinación y reglas Human-in-the-Loop.
