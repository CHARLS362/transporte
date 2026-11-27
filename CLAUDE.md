# CLAUDE.md — AltiplanoFlow AI

Plataforma de estado vial y movilidad para la Región Puno (concurso de vibe coding, temática Transporte). Se construye en paralelo con **Antigravity** y **Codex** sobre el mismo repo.

## Fuente de verdad (léela antes de actuar)
1. `.agents/AGENTS.md` — roles, prioridad de skills y propiedad de archivos.
2. `AGENTS.md` (raíz) — qué herramienta cumple cada rol.
3. `.agents/orchestration/orchestration.yaml` — etapas y compuertas de prueba.
4. `docs/05_viabilidad_y_orquestacion_agentes.md` — viabilidad. Con ≤ 1 h restante, manda la skill `hackathon-1h-sprint`.

## Rol de Claude Code
`backend-engineer` + integración + revisión cruzada. Escribe solo en `apps/api/src/`, `packages/contracts/`, `docs/sprint/`. Voz con ElevenLabs (skill `elevenlabs-voice`). Delega segunda opinión a Codex (`codex:rescue`).

## Reglas
- Antes de trabajar: `git pull --rebase`. Antes de borrar o sobrescribir algo que no creaste: preguntar.
- Commits solo en la ventana 1:45 pm – 4:15 pm; cada prompt de Claude se registra en `CONCURSO_IA.md` (lo mantiene Antigravity: pásale hora + prompt + resultado, o anótalo en `docs/sprint/BOARD.md`).
- `domain/` sin frameworks ni SDKs; RFC 7807; proveedores con modo mock/determinístico; claves solo en `.env`.
- Datos de demo rotulados; sin cifras de impacto sin fuente; sin scraping del Estado; sin audios crudos persistidos (Ley N° 29733); no afirmar quechua/aimara sin Golden Set.

## Skills
Fuente única: `.agents/skills/` (Codex y Antigravity la leen directamente). Para Claude Code: `powershell -ExecutionPolicy Bypass -File scripts/sync-skills.ps1` (copia a `.claude/skills/`, ignorada por git).

## Comandos
- API (`apps/api`): `ruff check . && pytest`
- Web (`apps/web`): `npm run typecheck && npm run build`
- Geo: `python .agents/skills/puno-geo-domain/scripts/validate_geojson.py`
