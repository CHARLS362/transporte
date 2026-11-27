# AltiplanoFlow AI — Solución Integral de Transporte con IA para la Región Puno

> **Temática de Hackatón:** Transporte en la Región Puno (Perú)  
> **Enfoque:** Movilidad Inteligente, Inclusiva (Español / Quechua / Aimara / Inglés), Multimodal y Resiliente al Altiplano.

---

## Visión General

**AltiplanoFlow AI** es un ecosistema integral basado en Inteligencia Artificial diseñado específicamente para los retos reales de la Región Puno: el eje vial **Puno–Juliaca (PE-3S)**, el centro histórico de Puno, los óvalos y mercados de Juliaca, el transporte interprovincial, el **Aeropuerto Inca Manco Cápac** y el transporte lacustre en el **Lago Titicaca (Puerto Muelle)**.

Conecta en tiempo real a los **4 actores clave** de la movilidad regional:

| Actor | Solución Principal con IA |
| :--- | :--- |
| **1. Municipalidad / Autoridades** | Centro de Control con Visión Computacional (conteo vehicular y congestión en CCTV), Simulador de Desvíos (Candelaria/ferias/paros), Fiscalización ALPR y Copiloto Analítico con RAG sobre ordenanzas. |
| **2. Usuario de Transporte Público** | Asistente multimodal por voz y texto (PWA + WhatsApp) en **Español, Quechua y Aimara**, ETA híbrido sin depender 100% de GPS en combis, alertas de clima/paros y seguridad en ruta. |
| **3. Conductores Diarios** | Copiloto Vial del Altiplano manos libres con alertas tempranas de neblina, granizo, bloqueos y baches, predicción de estacionamiento y mapa de calor de demanda para taxis/mototaxis. |
| **4. Turista Nacional e Internacional** | Acceso vía **QR sin registro** (`EN / ES / PT / FR`), planificador puerta a isla (Aeropuerto Juliaca ↔ Puno ↔ Puerto Muelle/Uros/Taquile ↔ Sillustani), calculadora de **Tarifa Justa**, verificador de operadores formales y rutas peatonales **Anti-Soroche**. |

---

## Documentación y Planes Detallados

Toda la planificación técnica, estratégica y de diseño del proyecto se encuentra organizada en `docs/`:

1. **[Plan 1: Ideas y Soluciones Reales con IA (`docs/01_ideas_y_soluciones_puno.md`)](docs/01_ideas_y_soluciones_puno.md)**  
   Diagnóstico local de Puno, matriz completa de soluciones para los 4 actores, alcance del MVP ganador para 24–48 horas y métricas de impacto.
2. **[Plan 2: Arquitectura Técnica Integral (`docs/02_arquitectura_tecnica.md`)](docs/02_arquitectura_tecnica.md)**  
   Diagramas de arquitectura y flujo en tiempo real, stack recomendado (`FastAPI`, `Next.js`, `MapLibre GL`, `PostgreSQL/PostGIS + pgvector`, `Redis`, `YOLO11`, `Gemini API`), estrategia offline-first, privacidad (Ley N° 29733) y despliegue.
3. **[Plan 3: Código Limpio y Escalable (`docs/03_codigo_limpio_y_escalable.md`)](docs/03_codigo_limpio_y_escalable.md)**  
   Monolito Modular con Clean Architecture (Hexagonal), estructura de monorepo, contratos tipados, manejo de errores RFC 7807, mocks de contingencia para demos, pirámide de testing y flujo Git.
4. **[Plan 4: Diseño UX/UI y Skills Profesionales (`docs/04_diseno_y_skills_profesionales.md`)](docs/04_diseno_y_skills_profesionales.md)**  
   Sistema de diseño adaptado al Altiplano (alto contraste solar, modo nocturno, manos libres, acceso QR) y arquitectura de Agent Skills.

---

## Agent Skills Incluidas (`.agents/skills/`)

Este repositorio incluye skills profesionales listas para guiar a agentes de IA durante el desarrollo y la operación del sistema:

- [`puno-geo-domain`](.agents/skills/puno-geo-domain/SKILL.md) — Estándares geoespaciales PostGIS (`EPSG:4326` / `EPSG:32719`), bounding box de Puno y ejes viales críticos.
- [`clean-fastapi-module`](.agents/skills/clean-fastapi-module/SKILL.md) — Estándar de creación de módulos en Clean Architecture, errores RFC 7807 y mocks de contingencia.
- [`maplibre-command-ui`](.agents/skills/maplibre-command-ui/SKILL.md) — Estándares de mapas en tiempo real, accesibilidad WCAG AAA y modo offline PWA.
- [`tourist-concierge-fair-fare`](.agents/skills/tourist-concierge-fair-fare/SKILL.md) — Reglas de movilidad turística segura, tarifas justas, rutas anti-soroche y alertas aeropuerto/muelle.

---

## Próximos Pasos del Equipo

- [ ] Inicializar `apps/api` (FastAPI + PostGIS + Redis) y `apps/web` (Next.js + MapLibre).
- [ ] Cargar datos semilla geoespaciales de Puno y Juliaca en `data/seeds/`.
- [ ] Implementar el flujo de ciclo cerrado en vivo (Visión IA + Reporte Voz Multilingüe + Dashboard Municipal + Modo Turista QR).
