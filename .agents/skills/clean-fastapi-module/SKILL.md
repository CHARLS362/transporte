---
name: clean-fastapi-module
description: Estándar para crear módulos en el Monolito Modular FastAPI usando Clean Architecture (domain, application, infrastructure, api), manejo de errores RFC 7807 y proveedores mockeables.
---

# Construcción de Módulos Limpios en FastAPI

## 1. Estructura Obligatoria por Módulo
Cada módulo bajo `apps/api/src/modules/<nombre>/` debe contener:
- `domain/`: Entidades, Value Objects y `Protocol` (puertos). **Prohibido importar FastAPI, SQLAlchemy, Redis o SDKs de IA aquí.**
- `application/`: Casos de uso (`use_cases.py`) que reciben puertos por inyección de dependencias.
- `infrastructure/`: Adaptadores concretos (PostGIS, Redis, Gemini, YOLO) y sus equivalentes `Mock*` para contingencia offline.
- `api/`: Routers FastAPI (`router.py`) y DTOs (`schemas.py` con Pydantic v2).

## 2. Reglas de Calidad y Resiliencia
- Tipado estricto en todas las firmas (`mypy` + `ruff`).
- Errores HTTP en formato **RFC 7807 (Problem Details)** con `type`, `title`, `status`, `detail` e `instance`.
- Todo servicio externo (IA, Clima, Visión) debe soportar un modo `mock` controlado por variable de entorno para garantizar demos 100% estables.
- Escribir al menos pruebas unitarias para reglas de dominio y pruebas de contrato para cada endpoint crítico.
