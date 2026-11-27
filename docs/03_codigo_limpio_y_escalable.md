# Plan 3: Código Limpio y Escalable (Clean Architecture + Monolito Modular)

> [!IMPORTANT]
> En una hackatón, el error más común es elegir entre **"código espagueti imposible de depurar a las 3 a.m."** o **"sobre-ingeniería con 12 microservicios que nunca se integran"**. La solución óptima es un **Monolito Modular con Arquitectura Limpia (Hexagonal)** dentro de un Monorepo.

---

## 1. Estilo Arquitectónico de Código: Monolito Modular

Cada capacidad del negocio vive en su propio **módulo aislado** con límites claros. Si mañana la Municipalidad de Puno necesita escalar el módulo de Visión o Telemetría en servidores independientes, se extrae ese módulo a un microservicio sin tocar la lógica de negocio.

```mermaid
flowchart LR
    subgraph Module["Estructura Interna de Cada Módulo (Clean Architecture)"]
        API["api/\n(Routers HTTP / WS / Schemas DTO)"]
        App["application/\n(Casos de Uso / Servicios)"]
        Dom["domain/\n(Entidades, Reglas, Puertos/Interfaces)"]
        Infra["infrastructure/\n(PostGIS Repo, Gemini Client, YOLO, Redis)"]
    end

    API --> App
    App --> Dom
    Infra --> Dom
```

**Regla de Dependencia Estricta:**
- `domain/` **NO** importa FastAPI, SQLAlchemy, Redis ni SDKs de IA. Solo Python/TS puro y contratos (interfaces/protocols).
- `application/` orquesta casos de uso usando los puertos del dominio.
- `infrastructure/` implementa esos puertos (ej. `PostGISIncidentRepository`, `GeminiMultimodalAdapter`).

---

## 2. Estructura de Monorepo Recomendada

```text
transporte-puno/
├── apps/
│   ├── web/                          # Next.js (Dashboard Municipal + PWA Pasajero/Conductor/Turista)
│   │   ├── src/
│   │   │   ├── app/                  # Rutas: /municipal, /pasajero, /conductor, /turista
│   │   │   ├── features/             # Vertical slices por módulo (map, alerts, assistant, tourism)
│   │   │   ├── components/ui/        # Sistema de diseño reutilizable
│   │   │   └── lib/                  # API client tipado, offline sync, i18n (es/qu/ay/en)
│   └── api/                          # FastAPI Backend (Monolito Modular)
│       ├── src/
│       │   ├── core/                 # Config (Pydantic Settings), logging, auth, errors
│       │   ├── modules/
│       │   │   ├── routing/          # Rutas de combis, paraderos, ETA, desvíos, rutas anti-soroche
│       │   │   ├── incidents/        # Reportes ciudadanos, bloqueos, clima
│       │   │   ├── vision/           # Conteo vehicular, detección congestión, ALPR
│       │   │   ├── assistant/        # Agente Gemini multilingüe + RAG ordenanzas
│       │   │   ├── tourism/          # Tarifas justas, Puerto Muelle, Aeropuerto Juliaca, operadores formales
│       │   │   └── municipal/        # KPIs, simulador de cierres, fiscalización
│       │   └── main.py               # Ensamblado de routers e inyección de dependencias
│       └── tests/                    # Unit, integration y evals de IA
├── packages/
│   └── contracts/                    # OpenAPI / JSON Schemas compartidos Backend <-> Frontend
├── .agents/
│   └── skills/                       # Skills profesionales para agentes de desarrollo
├── data/
│   └── seeds/                        # Datos semilla reales de Puno/Juliaca (GeoJSON, rutas)
├── docker-compose.yml                # PostGIS + Redis + API + Web en 1 comando
└── README.md
```

---

## 3. Principios y Estándares de Código Limpio

### A. Contratos Explícitos y Tipado Estricto
- **Backend (Python):** `Pydantic v2` para validación de entrada/salida, `type hints` obligatorios en todas las funciones, `ruff` (lint + format) y `mypy`.
- **Frontend (TypeScript):** `"strict": true` en `tsconfig.json`, prohibido usar `any` (usar `unknown` + validación con `zod`), generación automática de tipos desde el OpenAPI de FastAPI.

### B. Manejo de Errores Uniforme (RFC 7807)
Nunca devolver errores crudos o `500 Internal Server Error` sin contexto. Todas las respuestas de error siguen el estándar **Problem Details**:

```json
{
  "type": "https://altiplano-flow.pe/errors/route-blocked",
  "title": "Tramo vial bloqueado",
  "status": 409,
  "detail": "La carretera PE-3S km 1345 presenta bloqueo activo. Se adjuntan rutas alternas.",
  "instance": "/api/v1/routing/calculate"
}
```

### C. Inyección de Dependencias y "Mockabilidad" Total
> [!TIP]
> **Salvavidas de Hackatón:** Si falla el internet del auditorio o se agota una API externa durante la demo, tu código debe seguir funcionando cambiando **una sola variable de entorno** (`AI_PROVIDER=mock` o `WEATHER_PROVIDER=cached`).

Usar interfaces (Protocols) para todo servicio externo:
- `LLMProvider` → `GeminiProvider` | `MockLLMProvider`
- `WeatherProvider` → `OpenMeteoProvider` | `StaticAltiplanoWeatherProvider`
- `VisionAnalyzer` → `Yolo11Analyzer` | `PrecomputedVideoAnalyzer`

### D. Observabilidad y Logs Estructurados
- Usar `structlog` (Python) en formato JSON con `correlation_id` por petición.
- Medir latencia de llamadas a IA y consultas geoespaciales (`ST_DWithin`) para evitar cuellos de botella en la demo.

---

## 4. Estrategia de Testing Pragmática (Alta Confianza, Bajo Tiempo)

No hace falta 100% de cobertura en una hackatón, pero sí **pruebas quirúrgicas** en lo que no puede fallar:

| Nivel | Qué probar | Herramienta |
| :--- | :--- | :--- |
| **1. Unitarios (Dominio)** | Cálculo de índice de congestión, validación de coordenadas dentro de Puno, lógica de desvíos y scoring anti-spam. | `pytest` / `vitest` |
| **2. Integración (PostGIS)** | Consultas espaciales (paraderos cercanos a un punto, intersección de incidentes con rutas). | `pytest` + Testcontainers / PostGIS Docker |
| **3. Contratos API** | Que los endpoints críticos (`/incidents`, `/routing`, `/assistant`) cumplan el schema exacto que espera el Frontend. | `FastAPI TestClient` |
| **4. Evals de IA (Golden Set)** | 15 casos reales (en Español, Quechua, Aimara e Inglés turístico) verificando que el agente llama a la herramienta correcta, da tarifas justas y no alucina rutas ni salidas de lanchas inexistentes. | Script Python automatizado |

---

## 5. Flujo de Trabajo Git para Equipos de Hackatón

1. **Ramas cortas por feature:** `feat/vision-counter`, `feat/map-dashboard`, `feat/quechua-agent`. Nunca trabajar 4 personas directo sobre `main` sin coordinación.
2. **Conventional Commits:** `feat(vision): add congestion index calculation`, `fix(routing): handle empty bus stops`.
3. **Integración Continua mínima (<2 min):** Un workflow de GitHub Actions que corre `ruff check`, `pytest -m unit` y `npm run typecheck` en cada PR.
4. **Semillas reproducibles (`make seed`):** Un comando único que carga el GeoJSON de Puno/Juliaca, 10 rutas reales de transporte y 20 incidentes de prueba para que todo el equipo trabaje con los mismos datos desde la hora 1.
