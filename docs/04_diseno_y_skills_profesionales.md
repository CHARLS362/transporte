# Plan 4: Diseño UX/UI (Altiplano-First), Skills Prioritarias y Orquestación de Agentes

Este plan organiza el sistema de diseño contextual para Puno, la jerarquía oficial de **8 Agent Skills** en `.agents/skills/` y la **arquitectura de orquestación de agentes** en `.agents/orchestration/`.

---

## Parte A: Diseño de Producto y UX/UI para el Altiplano

### 1. Principios Contextualizados a Puno (>3,827 msnm)
- **Alto Contraste Solar (WCAG AAA):** La radiación solar del Altiplano dificulta pantallas pálidas; tipografía de alto contraste, jerarquía clara y botones táctiles `>= 56x56 px` en vistas móviles.
- **Modo Oscuro Antirreflejo:** Obligatorio en el Centro de Comando Municipal (`#0F172A`) y en el Copiloto Vial del Conductor para conducción nocturna o con neblina densa.
- **Inclusión Lingüística y Cero Fricción:** Selector visible **ES | QU | AY** para locales y **EN | ES | PT | FR** para turistas vía QR sin registro (`TOURIST_GUEST`).
- **Transparencia de Conectividad:** Indicador persistente `Online / Offline (Cola IndexedDB)` pensado para señal 3G/4G intermitente en carretera `PE-3S` y periferia.

### 2. Vistas del Sistema por Actor

| Perfil | Ruta Web | Componentes Clave | Paleta Semántica |
| :--- | :--- | :--- | :--- |
| **Municipalidad** | `/municipal` | Mapa MapLibre 70% + Panel IA 30%, KPIs en vivo, **Simulador de Desvíos (Candelaria/PE-3S)**, **Visión IA CCTV**, mapa de denuncias medio pasaje/recorte RTU y Copiloto RAG. | Fondo `#0F172A`, Fluido `#10B981`, Lento `#F59E0B`, Bloqueo `#EF4444`. |
| **Pasajero / UNAP** | `/pasajero` | Asistente voz/texto `ES/QU/AY`, tarjetas de rutas RTU (Alto Puno, UNAP, Salcedo, Jayllihuaya) con ETA y **medio pasaje S/ 0.50**, verificador de placa y denuncia rápida offline. | Claro alto contraste, Azul Titicaca `#0284C7`, Dorado Altiplano `#D97706`. |
| **Conductor** | `/conductor` | Banner de alerta temprana hablada (granizo, neblina, bloqueos, desvíos), reporte manos libres 1 toque, mapa de calor de demanda (UNAP/Terminal/Mercado) y cocheras. | Oscuro antirreflejo `#0B1120`, alertas de alto impacto y tipografía extra grande. |
| **Turista QR** | `/turista` | QR escaneable sin login, `EN/ES/PT/FR`, **Escudo Aeropuerto Juliaca (`PE-3S`)**, salidas **Puerto Muelle (Uros/Taquile)** + estado del lago, **Tarifa Justa PEN/USD**, verificador formal y **Ruta Anti-Soroche** con farmacias/iPerú. | Cálido de alto contraste, iconografía internacional y botón SOS destacado. |

---

## Parte B: Jerarquía Oficial de Skills (`.agents/skills/`)

Las skills se organizan en **3 Tiers de prioridad** para que los agentes de desarrollo carguen primero el contexto crítico y mantengan consistencia arquitectónica:

| Tier | Prioridad | Skill | Responsabilidad Exacta |
| :---: | :---: | :--- | :--- |
| **Tier 1** | **P0 — Crítica** | [`puno-geo-domain`](../.agents/skills/puno-geo-domain/SKILL.md) | Proyecciones `EPSG:4326`/`EPSG:32719`, bbox de Puno, ejes viales reales (`PE-3S`, rutas RTU, UNAP, Puerto Muelle), GeoJSON base y script `validate_geojson.py`. |
| **Tier 1** | **P0 — Crítica** | [`clean-fastapi-module`](../.agents/skills/clean-fastapi-module/SKILL.md) | Estructura hexagonal por módulo (`domain/application/infrastructure/api`), errores RFC 7807, adaptadores duales (`real/mock`) y tests `pytest`. |
| **Tier 1** | **P0 — Crítica** | [`maplibre-command-ui`](../.agents/skills/maplibre-command-ui/SKILL.md) | MapLibre GL JS optimizado (`source.setData()`), contraste WCAG AAA, diseño móvil `>=56px` y modo PWA Offline (`IndexedDB`). |
| **Tier 2** | **P1 — Alta** | [`agent-orchestration`](../.agents/skills/agent-orchestration/SKILL.md) | Patrón **Supervisor + 5 Agentes Especializados**, enrutamiento determinístico de intención/idioma, contratos de Tool Calling, circuit-breaker y guardrails anti-alucinación. |
| **Tier 2** | **P1 — Alta** | [`tourist-concierge-fair-fare`](../.agents/skills/tourist-concierge-fair-fare/SKILL.md) | Experiencia QR `TOURIST_GUEST`, Tarifa Justa PEN/USD, verificación formalidad (taxis/lanchas DICAPI), Escudo Aeropuerto y Ruta Anti-Soroche. |
| **Tier 2** | **P1 — Alta** | [`multilingual-agent-eval`](../.agents/skills/multilingual-agent-eval/SKILL.md) | Glosario validado Español Andino / Quechua Collao / Aimara + idiomas turísticos y Golden Set de 15 pruebas automatizadas. |
| **Tier 2** | **P1 — Alta** | [`ai-vision-pipeline`](../.agents/skills/ai-vision-pipeline/SKILL.md) | Conteo vehicular ponderado, Índice de Congestión `0–100`, anonimización obligatoria **Ley N° 29733** y fallback determinístico sin GPU. |
| **Tier 3** | **P2 — Calidad** | [`hackathon-demo-readiness`](../.agents/skills/hackathon-demo-readiness/SKILL.md) | Checklist pre-demo, validación de `CONCURSO_IA.md`, verificación de ventana de commits (`1:45 pm – 4:15 pm`) y guion de sustentación técnica de 3 min. |

---

## Parte C: Orquestación Multi-Agente (Desarrollo y Tiempo de Ejecución)

La especificación completa vive en [`.agents/AGENTS.md`](../.agents/AGENTS.md), [`.agents/orchestration/orchestration.yaml`](../.agents/orchestration/orchestration.yaml) y [`.agents/orchestration/runtime_agents.md`](../.agents/orchestration/runtime_agents.md).

```mermaid
flowchart LR
    Input["Entrada Multimodal\n(Voz / Texto / Foto / GPS / Evento)"] --> Sup["Supervisor Router\n(Detecta Rol + Idioma ES/QU/AY/EN/PT/FR)"]

    Sup --> A1["RouteAdvisorAgent\nRutas RTU, UNAP, ETA, Anti-Soroche"]
    Sup --> A2["IncidentTriageAgent\nClima, bloqueos, medio pasaje, anti-spam"]
    Sup --> A3["MunicipalAnalystAgent\nKPIs, RAG ordenanzas, desvíos Candelaria"]
    Sup --> A4["DriverCopilotAgent\nAlertas PE-3S, zonas rígidas, cocheras"]
    Sup --> A5["TouristConciergeAgent\nTarifa justa, formalidad, Puerto Muelle, vuelos"]

    A1 & A2 & A3 & A4 & A5 --> Tools["Domain Tools & Seeds\n(Cero alucinación)"]
    Tools --> Bus["EventBus Tiempo Real\n(Sincroniza los 4 portales)"]
```
