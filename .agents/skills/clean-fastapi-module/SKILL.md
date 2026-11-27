---
name: clean-fastapi-module
tier: Tier 1 (P0 - Core)
description: Estándar para crear módulos en el Monolito Modular FastAPI usando Clean Architecture hexagonal (domain, application, infrastructure, api), manejo uniforme de errores RFC 7807, eventos WebSocket y adaptadores duales real/mock.
---

# Construcción de Módulos Limpios en FastAPI (`Tier 1 / P0`)

## 1. Estructura Obligatoria por Módulo
Cada módulo bajo `apps/api/src/modules/<nombre>/` debe respetar la regla de dependencia estricta:
- `domain/`: Entidades, Value Objects, reglas puras y puertos (`typing.Protocol`). **Prohibido importar FastAPI, SQLAlchemy, Redis, HTTPX o SDKs de IA aquí.**
- `application/`: Casos de uso (`use_cases.py`) que inyectan puertos del dominio y emiten eventos al bus en tiempo real.
- `infrastructure/`: Adaptadores duales controlados por `.env` (`RealAdapter` para producción regional + `Mock/InMemoryAdapter` para contingencia offline y demo 100% estable).
- `api/`: Routers FastAPI (`router.py`) y contratos DTO (`schemas.py` en Pydantic v2).

## 2. Reglas de Calidad, Errores y Resiliencia
- Tipado estricto en todas las funciones (`from __future__ import annotations`, compatible con `ruff` y `mypy`).
- **RFC 7807 obligatorio (`application/problem+json`):** Todo error HTTP devuelve `type`, `title`, `status`, `detail` e `instance`. Nunca exponer stacktraces crudos.
- **Variables de conmutación limpias:** `STORAGE_BACKEND`, `REALTIME_BROKER`, `AI_PROVIDER`, `VISION_PROVIDER`, `WEATHER_PROVIDER`.
- **Logs estructurados JSON:** Incluir `X-Correlation-ID` y latencia en milisegundos por petición.
- **Pruebas mínimas por módulo:** Unitarias para reglas de dominio + pruebas de contrato HTTP (`TestClient`) validando respuestas exitosas y casos RFC 7807.
