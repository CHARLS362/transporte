---
name: multi-agent-collab
description: Protocolo de colaboración entre Claude Code, Codex y Antigravity trabajando en paralelo sobre el mismo repositorio de AltiplanoFlow AI - propiedad de carpetas, tablero compartido, traspasos, commits y revisión cruzada. Usar antes de repartir trabajo entre agentes, al tomar o entregar una tarea, o cuando dos agentes puedan tocar los mismos archivos.
---

# Colaboración multiagente

Las tres herramientas leen las mismas fuentes: **`.agents/AGENTS.md`** (roles y propiedad de archivos, fuente de verdad), **`AGENTS.md`** raíz (herramienta → rol), **`CLAUDE.md`** (Claude Code) y las skills de **`.agents/skills/`** (Codex y Antigravity las cargan de ahí; Claude Code desde `.claude/skills/` tras `scripts/sync-skills.ps1`).

## 1. Una carpeta, un dueño
- Cada carril escribe **solo** en sus carpetas (tabla en `AGENTS.md` y en `hackathon-1h-sprint` §3).
- Contratos compartidos (`packages/contracts/`) los cambia **solo** el orquestador (Claude Code). Quien necesite un cambio lo pide en el tablero; nadie edita el contrato "de paso".
- Si una tarea exige tocar una carpeta ajena: se anota en el tablero y la hace el dueño.

## 2. Tablero compartido: `docs/sprint/BOARD.md`
Única fuente de verdad del estado. Cada agente actualiza **su** fila al empezar y al terminar una tarea:

```markdown
| Carril | Agente | Tarea actual | Estado | Bloqueado por | Último commit |
| A | Claude Code | POST /eventos | en curso | — | abc123 |
```
Estados: `pendiente`, `en curso`, `listo para integrar`, `bloqueado`, `hecho`.

## 3. Git en modo hackatón
- **Misma máquina y misma carpeta:** todos en `main`, commits pequeños y frecuentes, cada uno hace `git add <sus carpetas>` (nunca `git add -A`). Así no hay merges.
- **Máquinas distintas:** una rama por carril (`feat/api-eventos`, `feat/web-mapa`, `feat/datos-seed`), `git pull --rebase` antes de empujar, merge a `main` en T=30.
- Conventional Commits con el carril: `feat(api): ...`, `test(api): ...`, `feat(web): ...`.
- Nunca: `git push --force`, reescribir historia ajena, commitear `.env`, ni borrar archivos sin commitear de otra herramienta (aunque parezcan "basura").
- Commits solo en la ventana oficial (1:45 pm – 4:15 pm) y cada prompt registrado en `CONCURSO_IA.md`.

## 4. Traspaso (handoff) — plantilla
Cuando un carril entrega algo que otro consume, deja en el tablero:
```
ENTREGA: <qué>  ·  CÓMO PROBAR: <comando>  ·  CONTRATO: <archivo/endpoint>  ·  LIMITACIONES: <qué falta>
```
Ejemplo: `ENTREGA: GET /eventos · CÓMO PROBAR: curl localhost:8000/eventos · CONTRATO: packages/contracts/evento_vial.schema.json · LIMITACIONES: sin filtro por bbox`.

## 5. Revisión cruzada (nadie aprueba su propio trabajo)
| Autor | Revisa |
| :--- | :--- |
| Claude Code (API) | Codex (`codex:rescue` o `codex exec` en modo lectura) |
| Codex (tests, datos) | Claude Code (`/code-review`) |
| Antigravity (web) | Claude Code (`run` + navegador integrado) |

## 6. Reglas que ningún agente rompe
Las de `.agents/AGENTS.md` y `AGENTS.md`: `domain/` sin frameworks, proveedores mockeables, datos de demo rotulados, sin cifras de impacto sin fuente, sin scraping del Estado, sin audios crudos persistidos, no afirmar quechua/aimara sin evaluación.

## 7. Señales de alarma → parar y avisar en el tablero
- Dos agentes modificaron el mismo archivo.
- Un test que pasaba ahora falla y no es de tu carril.
- Alguien necesita cambiar el contrato después de T=15.
