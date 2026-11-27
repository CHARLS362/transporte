# Plan 4: Diseño (UX/UI) y Uso de Skills Detalladas y Profesionales

Este plan cubre dos dimensiones complementarias que diferencian un prototipo escolar de un producto profesional ganador:
1. **Diseño de Producto y UX/UI** pensado para el contexto físico y cultural de Puno.
2. **Ingeniería de Skills Profesionales** (arquitectura modular de `SKILL.md` para agentes de desarrollo y habilidades operativas del asistente IA).

---

## Parte A: Plan de Diseño de Producto y UX/UI para Puno

### 1. Principios de Diseño Contextual (Altiplano-First)
- **Alto Contraste Solar:** En Puno la radiación solar a 3,827 msnm dificulta leer pantallas con colores pastel. La app de pasajero y conductor usa tipografía clara, alto contraste (WCAG AAA) y modo oscuro automático para conducción nocturna o con neblina.
- **Interacción "Cero Fricción" y Manos Libres:**
  - Para **conductores**: botones grandes (mínimo 56×56 px), máximo 2 toques para reportar un bloqueo/bache, y respuesta prioritaria por **voz**.
  - Para **pasajeros**: interfaz guiada por íconos universales + selector inmediato de idioma (**ES | QU | AY**) con botón de micrófono prominente.
- **Diseño Resiliente a Baja Conectividad:** Indicador claro de estado offline/online, mapas vectoriales ligeros (MapLibre) y carga progresiva sin pantallas en blanco.

### 2. Sistema de Vistas por Perfil

| Perfil | Pantalla Principal | Elementos Clave | Paleta Semántica |
| :--- | :--- | :--- | :--- |
| **Municipalidad** | **Centro de Comando (Desktop)** | Mapa a pantalla completa (70%), panel lateral de alertas priorizadas por IA (30%), KPIs superiores (Índice Congestión, Incidentes Activos, Unidades Monitoreadas), botón "Simular Desvío" y Copiloto IA. | Fondo oscuro profesional (`#0F172A`), alertas semafóricas: Fluido (`#10B981`), Lento (`#F59E0B`), Colapsado/Bloqueo (`#EF4444`). |
| **Pasajero** | **Mi Viaje (Mobile PWA)** | Buscador por voz/texto ("¿A dónde vas?"), mapa con paraderos cercanos, tarjetas de combis con ETA y nivel de llenado (Bajo/Medio/Lleno), botón de seguridad ("Verificar Placa / SOS"). | Fondo claro de alto contraste, acentos inspirados en identidad andina sobria (Azul Titicaca `#0284C7`, Dorado Altiplano `#D97706`). |
| **Conductor** | **Copiloto Vial (Mobile)** | Mapa de navegación limpio, banner superior de alerta temprana (Clima/Bloqueo/Zona Rígida), botón flotante de voz para reportar y botón rápido de "Buscar Cochera". | Modo oscuro antirreflejo, tipografía extra grande para lectura periférica segura. |
| **Turista** | **Puno Safe Mobility (Web QR sin login)** | Selector rápido de idioma (`EN / ES / PT / FR`), tarjetas directas ("Aeropuerto Juliaca", "Puerto Muelle / Uros", "Sillustani"), calculadora de **Tarifa Justa**, botón "Verificar Taxi/Lancha" y toggle de **Ruta Anti-Soroche** (baja pendiente). | Claro y cálido con iconografía universal internacional, alertas de vuelo/clima destacadas y botón SOS directo a Policía de Turismo / iPerú. |

---

## Parte B: Plan de Uso de Skills Detalladas y Profesionales

Las **Skills** son paquetes de conocimiento, procedimientos, reglas y scripts reutilizables (`SKILL.md` + `references/` + `scripts/`). En este proyecto las usaremos en **dos niveles**:

### Nivel 1: Skills de Ingeniería (para que los Agentes IA construyan el proyecto como un equipo Senior)

Guarda estas skills en `.agents/skills/` dentro del repositorio. Así, cada vez que pidas código a un agente, seguirá estándares profesionales sin repetir instrucciones:

| Skill | Propósito y Responsabilidad | Cuándo se activa |
| :--- | :--- | :--- |
| `puno-geo-domain` | Contiene coordenadas exactas de Puno/Juliaca, ejes viales (`PE-3S`, Av. El Sol, Av. La Torre, Circunvalación), glosario vial local y reglas de PostGIS (`SRID 4326` / `32719` UTM Zona 19S). | Al crear modelos geoespaciales, seeds, mapas o consultas de distancia. |
| `clean-fastapi-module` | Plantilla exacta para crear un nuevo módulo del Monolito Modular (`domain/`, `application/`, `infrastructure/`, `api/`), errores RFC 7807 y tests `pytest`. | Al implementar cualquier endpoint o caso de uso en el backend. |
| `maplibre-command-ui` | Estándares de componentes geoespaciales (MapLibre + Deck.gl), diseño accesible WCAG AAA, modo offline PWA y optimización de renders en tiempo real. | Al construir vistas del dashboard municipal o la PWA. |
| `ai-vision-pipeline` | Reglas de procesamiento de video con YOLO11, cálculo estandarizado del Índice de Congestión, anonimización obligatoria de rostros/placas y modo fallback/mock. | Al trabajar en el módulo de cámaras y analítica de tráfico. |
| `multilingual-agent-eval` | Protocolo de diseño de prompts con Gemini Tool Calling, glosario validado de Quechua Collao / Aimara para transporte, y ejecución del Golden Set de evaluación. | Al modificar el asistente conversacional o sus herramientas. |
| `hackathon-demo-readiness` | Checklist automatizado pre-demo: verificación de Docker Compose, seeds cargados, latencia de endpoints, modo offline de respaldo y guion técnico de 3 minutos. | En las últimas 4 horas antes de la presentación al jurado. |

### Nivel 2: Skills Operativas del Producto IA (Capacidades del Agente en Producción)

El agente IA del sistema no es un prompt gigante monolítico; despacha la petición a **habilidades especializadas** según el rol e intención:

```mermaid
flowchart LR
    Input["Entrada Multimodal\n(Voz / Texto / Foto / GPS)"] --> Router["Enrutador de Intención e Idioma\n(ES / QU / AY / EN / PT / FR)"]

    Router --> S1["Skill: Route Advisor\nRutas combis, ETA, paraderos"]
    Router --> S2["Skill: Incident Triage\nClasifica bloqueos, clima, baches + severidad"]
    Router --> S3["Skill: Municipal Analyst\nKPIs, RAG ordenanzas, simulación desvíos"]
    Router --> S4["Skill: Driver Safety Copilot\nAlertas clima, cocheras, zonas rígidas"]
    Router --> S5["Skill: Tourist Concierge & Fair-Fare\nTarifa justa, Aeropuerto-Muelle, rutas anti-soroche"]
```

---

## Parte C: Plantilla Profesional de `SKILL.md` (Lista para Usar)

Cada skill en `.agents/skills/<nombre-skill>/SKILL.md` debe seguir esta anatomía profesional para máxima precisión y bajo consumo de tokens:

```markdown
---
name: puno-geo-domain
description: Estándares geoespaciales, proyecciones PostGIS y catálogo de vías críticas de la Región Puno. Usar al crear migraciones geoespaciales, datos semilla, cálculos de distancia o capas de MapLibre.
---

# Dominio Geoespacial — Región Puno

## 1. Reglas Obligatorias de Proyección (PostGIS)
- Almacenar geometrías de intercambio en **EPSG:4326 (WGS84)** (`GEOGRAPHY(Point, 4326)` o `GEOMETRY`).
- Para cálculos precisos de distancia en metros, buffers o áreas en Puno, proyectar a **EPSG:32719 (WGS 84 / UTM Zone 19S)** o usar tipo `GEOGRAPHY`.
- Validar siempre que las coordenadas pertenezcan al bounding box de la Región Puno (`lat: -17.3 a -13.0`, `lng: -71.2 a -68.8`).

## 2. Ejes y Puntos Críticos de Referencia (para Seeds y Demos)
- **Puno Centro:** `-15.8402, -70.0219` (Av. El Sol, Av. La Torre, Av. Simón Bolívar, Jr. Deustua, Puerto Muelle).
- **Juliaca Centro:** `-15.4997, -70.1333` (Av. Circunvalación, Mercado Túpac Amaru, Salida a Puno/Cusco/Huancané).
- **Corredor Crítico PE-3S:** Tramo Puno – Paucarcolla – Caracoto – Juliaca (~44 km).

## 3. Reglas de Rendimiento
- Crear índice `GIST` en toda columna geométrica.
- Retornar GeoJSON simplificado (`ST_SimplifyPreserveTopology`) para capas de mapa en móvil.

## 4. Referencias
- Ver `references/corredores_puno.geojson` para geometrías base.
- Ejecutar `scripts/validate_geojson.py` antes de commitear nuevos datos semilla.
```

---

## Checklist de Adopción Inmediata

1. **Crear la estructura del monorepo** (`apps/api`, `apps/web`, `.agents/skills/`).
2. **Instalar las 3 primeras skills críticas** (`puno-geo-domain`, `clean-fastapi-module`, `maplibre-command-ui`) antes de escribir la primera línea de código de negocio.
3. **Alinear al equipo** asignando 1 responsable por módulo (Backend/Geo, Visión IA, Agente Multilingüe, Frontend/Mapas) usando los contratos compartidos en `packages/contracts/`.
