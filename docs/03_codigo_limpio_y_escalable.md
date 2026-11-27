# Plan 3: Código Limpio, Monolito Modular y Calidad Verificable

> [!IMPORTANT]
> **Principio rector:** Ni código espagueti imposible de sustentar ante el jurado, ni sobre-ingeniería de microservicios que nunca integran a tiempo. Construimos un **Monolito Modular con Arquitectura Hexagonal (Clean Architecture)** donde cada módulo puede explicarse, probarse y escalarse de forma independiente.

---

## 1. Arquitectura Interna por Módulo (Regla de Dependencia Estricta)

```mermaid
flowchart LR
    subgraph Module["Cada módulo en apps/api/src/modules/<nombre>/"]
        API["api/\nRouters FastAPI + Schemas Pydantic v2"]
        App["application/\nCasos de Uso + Orquestación"]
        Dom["domain/\nEntidades + Reglas + Puertos (Protocol)"]
        Infra["infrastructure/\nAdaptadores Reales + Mocks de Contingencia"]
    end

    API --> App
    App --> Dom
    Infra --> Dom
```

**Reglas innegociables:**
- `domain/` contiene Python puro (dataclasses, value objects, reglas de negocio y `Protocol`). **Cero imports** de FastAPI, SQLAlchemy, Redis, HTTPX o SDKs de IA.
- `application/` orquesta casos de uso inyectando puertos del dominio y publicando eventos al bus en tiempo real.
- `infrastructure/` implementa los puertos con pares `RealAdapter` + `MockAdapter` controlados por `.env`.
- `api/` solo valida DTOs, invoca casos de uso y traduce excepciones de dominio a **RFC 7807**.

---

## 2. Estructura Oficial del Monorepo

```text
transporte/
├── CONCURSO_IA.md                        # Obligatorio: IA usada, Skills y Historial de Prompts
├── README.md                             # Punto de entrada y guía rápida
├── docker-compose.yml                    # Stack completo (PostGIS + Redis + API + Web)
├── Makefile                              # Comandos únicos: seed, validate, test, eval, dev
├── .agents/
│   ├── AGENTS.md                         # Mapa maestro de agentes, prioridades y handoffs
│   ├── orchestration/
│   │   ├── orchestration.yaml            # Grafo declarativo (Dev Pipeline + Runtime Multi-Agente)
│   │   └── runtime_agents.md             # Especificación de Supervisor + 5 Agentes + Guardrails
│   └── skills/                           # 8 Skills organizadas por Tier (1: Core, 2: IA/Producto, 3: Demo)
│       ├── puno-geo-domain/              # Tier 1 + references/corredores_puno.geojson + scripts/validate_geojson.py
│       ├── clean-fastapi-module/         # Tier 1
│       ├── maplibre-command-ui/          # Tier 1
│       ├── agent-orchestration/          # Tier 2 (Supervisor, Sub-agentes, Guardrails)
│       ├── tourist-concierge-fair-fare/  # Tier 2
│       ├── multilingual-agent-eval/      # Tier 2
│       ├── ai-vision-pipeline/           # Tier 2
│       └── hackathon-demo-readiness/     # Tier 3
├── data/
│   └── seeds/                            # Semillas reales de Puno/Juliaca/UNAP/Titicaca
│       ├── corredores_puno.geojson
│       ├── operadores_formales.json
│       ├── ordenanzas_puno.json
│       └── tarifas_justas.json
├── packages/
│   └── contracts/                        # OpenAPI JSON exportado para tipado estricto
├── docs/                                 # Planes 01 al 05 (Visión, Arquitectura, Código, Diseño, Viabilidad)
└── apps/
    ├── api/                              # Backend FastAPI (Monolito Modular)
    │   ├── src/
    │   │   ├── core/                     # config, errors (RFC 7807), geo, events, logging, seeds
    │   │   ├── modules/
    │   │   │   ├── routing/              # Rutas RTU, UNAP, paraderos, ETA híbrido, Anti-Soroche
    │   │   │   ├── incidents/            # Clima, bloqueos, medio pasaje, recorte RTU, anti-spam
    │   │   │   ├── vision/               # Conteo vehicular, congestión 0-100, anonimización Ley 29733
    │   │   │   ├── tourism/              # Tarifa justa PEN/USD, Puerto Muelle, Escudo Aeropuerto, verificador
    │   │   │   ├── municipal/            # KPIs, simulador desvíos Candelaria/paros, fiscalización
    │   │   │   └── assistant/            # Supervisor Multi-Agente + 5 sub-agentes + RAG ordenanzas
    │   │   └── main.py
    │   └── tests/                        # Unit, API Contracts RFC 7807 y Golden Set Evals (15 casos)
    └── web/                              # Frontend Next.js + MapLibre GL + PWA Offline-First
        └── src/
            ├── app/                      # /, /municipal, /pasajero, /conductor, /turista
            ├── features/                 # Vertical slices (map, alerts, assistant, tourism, vision)
            ├── components/ui/            # Sistema de diseño WCAG AAA
            └── lib/                      # Cliente API tipado, WebSocket, IndexedDB offline, i18n
```

---

## 3. Estándares Obligatorios de Calidad y Sustentación

### A. Contratos y Tipado Estricto
- **Backend:** `Pydantic v2`, `from __future__ import annotations`, tipado explícito en todas las firmas, formato limpio compatible con `ruff` y `mypy`.
- **Frontend:** `"strict": true` en `tsconfig.json`, prohibido `any`, contratos alineados a `packages/contracts/openapi.json`.

### B. Manejo Uniforme de Errores (RFC 7807)
Toda respuesta de error (`400`, `404`, `409`, `422`, `500`) usa `application/problem+json`:

```json
{
  "type": "https://altiplano-flow.pe/errors/out-of-puno-bounds",
  "title": "Coordenada fuera de la Región Puno",
  "status": 422,
  "detail": "La ubicación (-12.0464, -77.0428) excede el bounding box válido de la Región Puno.",
  "instance": "/api/v1/incidents"
}
```

### C. Pirámide de Verificación Pragmática
| Nivel | Qué valida | Objetivo |
| :--- | :--- | :--- |
| **1. Validación Geoespacial** | `scripts/validate_geojson.py` sobre todas las semillas GeoJSON. | 0 coordenadas fuera de Puno (`EPSG:4326`). |
| **2. Tests Unitarios (Dominio)** | Bounding box, índice de congestión, tarifa justa, anti-soroche, anti-spam, simulación de desvíos. | Reglas de negocio 100% determinísticas. |
| **3. Tests de Contratos API** | Endpoints críticos + respuestas **RFC 7807** con `FastAPI TestClient`. | Cero sorpresas de integración con el Frontend. |
| **4. Evals Multi-Agente (Golden Set)** | 15 casos en `ES / QU / AY / EN / PT / FR` verificando delegación al agente correcto y cero alucinación. | Garantiza precisión del orquestador IA. |

### D. Disciplina Git para el Concurso (`1:45 pm – 4:15 pm`)
- Commits atómicos con **Conventional Commits** (`docs:`, `feat:`, `fix:`, `test:`, `chore:`) exclusivamente dentro de la ventana horaria permitida.
- Cada hito significativo actualiza **`CONCURSO_IA.md`** con el historial real de prompts y skills empleados.
