# AltiplanoFlow AI — Solución Integral de Transporte con IA para la Región Puno

> **Temática del Concurso:** Transporte en la Región Puno (Perú)  
> **Enfoque:** Movilidad Inteligente, Inclusiva (**Español / Quechua Collao / Aimara / Inglés / Portugués / Francés**), Multimodal y Resiliente al Altiplano.  
> **Cumplimiento de Concurso:** Ver **[`CONCURSO_IA.md`](CONCURSO_IA.md)** (Inteligencia Artificial utilizada, Skills organizados e Historial de Prompts).

---

## Visión General

**AltiplanoFlow AI** es un ecosistema modular de movilidad impulsado por **orquestación multi-agente e IA geoespacial**, diseñado específicamente para resolver los problemas reales y verificables de la Región Puno:

- **Transporte Urbano RTU y Comunidad UNAP:** rutas RTU-02, RTU-07, RTU-11A y RTU-39 (Alto Puno, UNAP, Centro, Salcedo, Jayllihuaya), combate al recorte de rutas y fiscalización del **medio pasaje universitario/escolar (Ley N° 26271)**.
- **Seguridad Vial Interprovincial:** eje crítico **Puno–Juliaca (PE-3S)**, alertas tempranas de neblina, granizadas, heladas y bloqueos hacia **Juliaca–Arequipa** y **Desaguadero**.
- **Turismo Seguro y Transporte Lacustre:** conexión puerta a isla desde el **Aeropuerto Inca Manco Cápac** hasta el **Puerto Muelle (Lago Titicaca — Uros, Taquile, Amantaní)** con monitoreo de nivel de embarque, **Tarifa Justa (PEN/USD)** y rutas peatonales **Anti-Soroche**.

Conecta en tiempo real a los **4 actores clave** en un ciclo cerrado:

| Actor | Solución Principal con IA |
| :--- | :--- |
| **1. Municipalidad / Autoridades** | Centro de Control MapLibre + Visión IA CCTV (congestión 0–100 y anonimización Ley N° 29733), Simulador de Desvíos (Candelaria/paros), Fiscalización de denuncias RTU/medio pasaje y Copiloto RAG sobre ordenanzas. |
| **2. Pasajero Urbano / UNAP** | PWA Offline-First por voz/texto en **Español, Quechua Collao y Aimara**, rutas RTU con ETA híbrido, tarifa oficial adulto vs. medio pasaje y verificación/denuncia de unidades. |
| **3. Conductores Diarios** | Copiloto Vial manos libres del Altiplano con alertas habladas de neblina, granizo, bloqueos y zonas rígidas, cocheras y mapa de calor de demanda. |
| **4. Turista Nacional e Internacional** | Acceso vía **QR sin registro** (`EN / ES / PT / FR`), **Escudo Aeropuerto Juliaca (`PE-3S`)**, **Tarifa Justa**, verificador de taxis/lanchas formales, estado del **Puerto Muelle** y ruteo peatonal **Anti-Soroche**. |

---

## Documentación de Arquitectura y Viabilidad (`docs/`)

1. **[Plan 1: Ideas y Soluciones Reales en Puno (`docs/01_ideas_y_soluciones_puno.md`)](docs/01_ideas_y_soluciones_puno.md)** — Diagnóstico urbano (RTU/UNAP/medio pasaje), interprovincial (`PE-3S`), lacustre (Lago Titicaca) y alcance por fases.
2. **[Plan 2: Arquitectura Técnica Híbrida (`docs/02_arquitectura_tecnica.md`)](docs/02_arquitectura_tecnica.md)** — Arquitectura Hexagonal con adaptadores duales (Demo resiliente ↔ Producción Regional), WebSocket en tiempo real, PWA Offline-First y privacidad (Ley N° 29733).
3. **[Plan 3: Código Limpio y Monolito Modular (`docs/03_codigo_limpio_y_escalable.md`)](docs/03_codigo_limpio_y_escalable.md)** — Estructura de monorepo, regla de dependencia Clean Architecture, errores RFC 7807 y pirámide de testing.
4. **[Plan 4: Diseño UX/UI y Jerarquía de Skills (`docs/04_diseno_y_skills_profesionales.md`)](docs/04_diseno_y_skills_profesionales.md)** — Sistema Altiplano-First (WCAG AAA), catálogo de 8 Skills por prioridad y mapa multi-agente.
5. **[Plan 5: Análisis de Viabilidad y Orquestación (`docs/05_viabilidad_y_orquestacion_agentes.md`)](docs/05_viabilidad_y_orquestacion_agentes.md)** — Evaluación honesta de viabilidad (<2h concurso vs. 3–12 meses en Puno) y orquestación en dos planos (Build-Time y Run-Time).

---

## Orquestación de Agentes y Skills Prioritarias (`.agents/`)

Toda la coordinación entre agentes de desarrollo y agentes del producto está centralizada en [`.agents/AGENTS.md`](.agents/AGENTS.md) y [`.agents/orchestration/`](.agents/orchestration/orchestration.yaml):

### Skills Organizadas por Prioridad (`.agents/skills/`)
- **Tier 1 (Core — P0):**
  - [`puno-geo-domain`](.agents/skills/puno-geo-domain/SKILL.md) — Estándares `EPSG:4326`/`EPSG:32719`, bbox de Puno, ejes viales, [`corredores_puno.geojson`](.agents/skills/puno-geo-domain/references/corredores_puno.geojson) y validador [`validate_geojson.py`](.agents/skills/puno-geo-domain/scripts/validate_geojson.py).
  - [`clean-fastapi-module`](.agents/skills/clean-fastapi-module/SKILL.md) — Clean Architecture hexagonal, errores RFC 7807 y adaptadores duales mock/real.
  - [`maplibre-command-ui`](.agents/skills/maplibre-command-ui/SKILL.md) — MapLibre GL JS sin re-renders, accesibilidad WCAG AAA y cola offline `IndexedDB`.
- **Tier 2 (IA y Producto — P1):**
  - [`agent-orchestration`](.agents/skills/agent-orchestration/SKILL.md) — Supervisor Router + 5 Agentes Especializados, Tool Calling estricto, circuit-breaker y guardrails.
  - [`tourist-concierge-fair-fare`](.agents/skills/tourist-concierge-fair-fare/SKILL.md) — Modo Turista QR, Tarifa Justa PEN/USD, formalidad DICAPI/DIRCETUR, Escudo Aeropuerto y Anti-Soroche.
  - [`multilingual-agent-eval`](.agents/skills/multilingual-agent-eval/SKILL.md) — Glosario Quechua Collao / Aimara + idiomas turísticos y Golden Set de 15 pruebas.
  - [`ai-vision-pipeline`](.agents/skills/ai-vision-pipeline/SKILL.md) — Conteo vehicular, Índice de Congestión `0–100`, anonimización Ley N° 29733 y fallback sin GPU.
- **Tier 3 (Calidad y Demo — P2):**
  - [`hackathon-demo-readiness`](.agents/skills/hackathon-demo-readiness/SKILL.md) — Checklist pre-demo, cumplimiento de bases del concurso y guion de sustentación de 3 minutos.

### Documentación de Orquestación
- **[`.agents/AGENTS.md`](.agents/AGENTS.md)** — Directorio maestro de roles, matriz de carga de skills y protocolo de handoffs.
- **[`.agents/orchestration/orchestration.yaml`](.agents/orchestration/orchestration.yaml)** — Grafo declarativo de agentes (Build-Time y Run-Time).
- **[`.agents/orchestration/runtime_agents.md`](.agents/orchestration/runtime_agents.md)** — Especificación de contratos, herramientas y límites de latencia del Supervisor y los 5 agentes.

---

## Validación Rápida

```bash
python3 .agents/skills/puno-geo-domain/scripts/validate_geojson.py
```

---

## Hoja de Ruta Inmediata (Ejecución MVP)

- [x] Diagnóstico regional, análisis de viabilidad y arquitectura híbrida hexagonal.
- [x] Organización de las 8 Skills prioritarias, orquestación multi-agente y `CONCURSO_IA.md`.
- [x] Semillas geoespaciales reales de Puno/Juliaca/UNAP/Titicaca + script validador.
- [ ] Implementar `apps/api` (FastAPI Clean Architecture + WebSocket + tests + 15 evals).
- [ ] Implementar `apps/web` (Next.js + MapLibre GL + PWA Offline + 4 portales en ciclo cerrado).
