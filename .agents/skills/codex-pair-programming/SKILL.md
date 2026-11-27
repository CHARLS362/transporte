---
name: codex-pair-programming
description: Cómo usar OpenAI Codex como segundo agente de AltiplanoFlow AI - qué tareas delegarle (pruebas, datos semilla, scripts, revisión), cómo escribir el encargo, cómo invocarlo desde Claude Code o desde su CLI y cómo validar lo que entrega. Usar al repartir trabajo a Codex, al pedir una segunda opinión o cuando un bug bloquea más de 10 minutos.
---

# Codex como compañero de programación

## 1. Qué le toca a Codex
Codex rinde mejor con tareas **bien especificadas y verificables**. En el sprint de 1 hora es dueño del carril B:
- `apps/api/tests/`: pruebas pytest escritas **desde el contrato** (`packages/contracts/evento_vial.schema.json`), no desde la implementación.
- `data/seeds/`: seed del corredor PE-3S (Puno, Juliaca, puente, aeropuerto Inca Manco Cápac, Salcedo, Caracoto) con coordenadas dentro del bbox de Puno y `"origen": "demostracion"`; validar con `python .agents/skills/puno-geo-domain/scripts/validate_geojson.py <archivo>`.
- `scripts/`: carga del seed y prueba de humo (`scripts/smoke.ps1`).
- **Revisión cruzada** del código de Claude Code (solo lectura).
- **Rescate:** cuando un bug bloquea > 10 min, segunda línea de diagnóstico.

No le toca: cambiar el contrato, `apps/web/`, ni `apps/api/src/` (salvo pedido explícito en el tablero).

## 2. Cómo invocarlo
**Desde Claude Code (plugin `codex`):**
- `codex:setup` — comprobar que la CLI de Codex está instalada y autenticada (hacerlo en T=0).
- `codex:rescue` — delegar diagnóstico o una implementación acotada; Claude recibe el resultado y lo verifica.

**Desde su propia terminal (en paralelo, carril B):**
```powershell
codex
```
O sin interacción, para tareas cerradas:
```powershell
codex exec "Lee AGENTS.md y la skill codex-pair-programming. Escribe apps/api/tests/test_api_contracts.py y test_domain_unit.py (compuerta de orchestration.yaml) contra packages/contracts/evento_vial.schema.json. No edites fuera de apps/api/tests/."
```
Codex lee `AGENTS.md` y las skills de `.agents/skills/` automáticamente.

## 3. Plantilla de encargo
```
CONTEXTO: lee AGENTS.md y la skill <nombre>.
TAREA: <una sola cosa>.
ARCHIVOS PERMITIDOS: <carpetas>.  NO TOQUES: <carpetas>.
TERMINADO CUANDO: <comando que debe pasar>.
ENTREGA: actualiza tu fila de docs/sprint/BOARD.md con la plantilla de traspaso.
```

## 4. Validar lo que entrega (siempre)
1. `git diff --stat` — ¿solo tocó sus carpetas?
2. Ejecutar el comando de "terminado".
3. Coordenadas del seed: lat entre −17.5 y −13.0, lon entre −71.2 y −68.8 (Región Puno).
4. Si la revisión de Codex reporta un problema en código de Claude: Claude lo verifica antes de corregir; no se aplica a ciegas.
