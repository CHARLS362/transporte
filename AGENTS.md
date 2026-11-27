# AGENTS.md — AltiplanoFlow AI (raíz)

Punto de entrada para **Codex**, **Antigravity** y **Claude Code**. La fuente de verdad de roles, skills y propiedad de archivos es **[`.agents/AGENTS.md`](.agents/AGENTS.md)** y **[`.agents/orchestration/orchestration.yaml`](.agents/orchestration/orchestration.yaml)**. Este archivo solo dice **qué herramienta cumple cada rol** en la hackatón.

## Antes de empezar
1. Lee `.agents/AGENTS.md`.
2. Lee las skills `hackathon-1h-sprint` y `multi-agent-collab` (`.agents/skills/`).
3. Actualiza tu fila en `docs/sprint/BOARD.md`.

## Herramienta → rol (de `.agents/AGENTS.md`)
| Herramienta | Rol | Escribe solo en | Skill de la herramienta |
| :--- | :--- | :--- | :--- |
| **Claude Code** | `backend-engineer` + integración y revisión | `apps/api/src/`, `packages/contracts/`, `docs/sprint/` | `clean-fastapi-module`, `elevenlabs-voice` |
| **Codex** | `qa-eval-guardian` (tests) + `geo-architect` | `apps/api/tests/`, `data/seeds/`, `scripts/` | `codex-pair-programming` |
| **Antigravity** | `frontend-engineer` + bitácora del concurso | `apps/web/`, `CONCURSO_IA.md` | `antigravity-workflow` |

## Reglas no negociables
- Commits solo dentro de la ventana oficial **1:45 pm – 4:15 pm** y registrados en `CONCURSO_IA.md` (IA usada, skills y prompts con hora, de **todas** las herramientas).
- `domain/` no importa frameworks ni SDKs. Errores RFC 7807.
- Todo proveedor externo tiene modo mock/determinístico. Claves solo en `.env` (ignorado), nunca en el frontend.
- Datos de demo rotulados "demostración". Nada de cifras de impacto sin fuente.
- Sin scraping de servicios del Estado. Sin audios crudos de usuarios persistidos (Ley N° 29733).
- No afirmar soporte de quechua/aimara sin resultados del Golden Set.
- Conventional Commits; `git add` solo de tus carpetas; `git pull --rebase` antes de `git push`; nunca `--force`.
- No borres archivos de otra herramienta, aunque no estén commiteados: pregunta en el tablero.
