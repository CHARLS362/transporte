# Plan 2: Arquitectura Técnica Mejorada (Híbrida Hexagonal + Multi-Agente + Offline-First)

> [!NOTE]
> **Mejora arquitectónica clave:** Se evoluciona el diseño inicial de 48h hacia una **Arquitectura Híbrida Hexagonal ("Zero-Friction Demo, Production-Scalable")**. Cada dependencia pesada externa (PostGIS, Redis, Gemini, YOLO11, Open-Meteo) queda detrás de un **Puerto de Dominio (`Protocol`)** con dos adaptadores intercambiables por variable de entorno: uno **resiliente local/offline** para garantizar 0 fallas en el concurso, y otro **productivo regional** listo para escalar sin reescribir lógica de negocio.

---

## 1. Diagrama de Arquitectura del Sistema

```mermaid
flowchart TB
    subgraph Clients["1. Canales Omnicanal (Offline-First PWA)"]
        MuniWeb["Portal Municipal\n(Centro de Comando Dark + MapLibre)"]
        PassPWA["Portal Pasajero / UNAP\n(PWA WCAG AAA + ES/QU/AY + IndexedDB)"]
        DriverPWA["Portal Conductor\n(Copiloto Manos Libres + Voz)"]
        TouristQR["Portal Turista QR\n(Sin login TOURIST_GUEST + EN/ES/PT/FR)"]
    end

    subgraph Edge["2. Ingesta, Sensores y APIs Externas"]
        CCTV["Cámaras CCTV / Frames\n(RTSP / Upload)"]
        Crowd["Crowdsourcing Anónimo\n(Reportes + GPS rotativo)"]
        Weather["Clima Altiplano\n(Open-Meteo / Caché)"]
    end

    subgraph Gateway["3. API Gateway & Tiempo Real (FastAPI)"]
        REST["REST API v1\n(Contratos OpenAPI + RFC 7807)"]
        WS["WebSocket Hub (/ws/live)\n(Ciclo Cerrado en Tiempo Real)"]
    end

    subgraph Orchestration["4. Capa de Orquestación Multi-Agente IA"]
        Supervisor["Supervisor / Intent & Lang Router\n(ES / QU / AY / EN / PT / FR)"]
        A1["RouteAdvisor\nAgent"]
        A2["IncidentTriage\nAgent"]
        A3["MunicipalAnalyst\nAgent (RAG)"]
        A4["DriverCopilot\nAgent"]
        A5["TouristConcierge\nAgent"]
        Guard["Guardrails & Anti-Alucinación\n(Solo datos vía Tools + Ley 29733)"]
    end

    subgraph Ports["5. Puertos de Infraestructura (Adaptadores Duales)"]
        Repo["GeoRepository\n(InMemory/SQLite ↔ PostGIS + pgvector)"]
        Broker["EventBroker\n(InMemory Hub ↔ Redis Pub/Sub)"]
        LLM["LLMProvider\n(Deterministic Mock ↔ Gemini API)"]
        Vision["VisionAnalyzer\n(Frame Mock ↔ YOLO11 Edge)"]
    end

    Clients <--> REST
    Clients <--> WS
    Edge --> REST
    REST <--> Supervisor
    Supervisor --> A1 & A2 & A3 & A4 & A5
    A1 & A2 & A3 & A4 & A5 --> Guard
    Guard <--> Ports
    REST <--> Ports
    WS <--> Broker
```

---

## 2. Flujo de Ciclo Cerrado en Tiempo Real (4 Actores Conectados)

Un único evento —por ejemplo, una granizada o bloqueo en Paucarcolla (`PE-3S`) reportado en **Quechua** o **Español**, o una denuncia de recorte de ruta en **UNAP**— actualiza automáticamente a los **4 actores**:

```mermaid
sequenceDiagram
    actor User as Pasajero / Conductor
    participant PWA as PWA Offline-First
    participant API as FastAPI Gateway
    participant Sup as Supervisor Multi-Agente
    participant Triage as IncidentTriageAgent
    participant Bus as EventBus (WS / Redis)
    participant Muni as Dashboard Municipal
    participant Tour as Portal Turista QR

    User->>PWA: Reporte voz/texto (ES/QU/AY): "Chikchi fuerte en Paucarcolla PE-3S"
    PWA->>API: POST /api/v1/incidents/voice (o encola en IndexedDB si offline)
    API->>Sup: Clasifica idioma (QU/ES) e intención -> delega a IncidentTriageAgent
    Sup->>Triage: Valida bbox Puno, calcula severidad y confianza anti-spam
    Triage-->>API: Incident persistido + evento estructurado
    API->>Bus: Publica evento "incident.created"
    Bus-->>Muni: Alerta roja en mapa MapLibre + sugerencia de desvío
    Bus-->>Tour: Activa Escudo Aeropuerto Juliaca (recomienda +30 min de salida)
    API-->>PWA: Respuesta hablada/escrita en idioma del usuario + ruta segura
```

---

## 3. Matriz de Adaptadores Duales (Concurso vs. Producción)

| Puerto (`Protocol`) | Modo Concurso / Offline (`.env` por defecto) | Modo Producción Regional (Puno / Juliaca) | Variable de Control |
| :--- | :--- | :--- | :--- |
| **`GeoRepository`** | Semillas GeoJSON validadas (`data/seeds/`) + repositorio en memoria/SQLite con cálculo geodésico `EPSG:4326` / `UTM 19S`. | PostgreSQL 16 + **PostGIS** (índices `GIST`, `ST_DWithin`, `ST_SimplifyPreserveTopology`) + **pgvector**. | `STORAGE_BACKEND=memory\|postgis` |
| **`RealtimeBroker`** | `RealtimeEventBus` async en memoria con broadcast WebSocket `/ws/live`. | **Redis 7 Pub/Sub + Streams** para múltiples réplicas de API. | `REALTIME_BROKER=inmemory\|redis` |
| **`LLMProvider`** | `DeterministicPunoAgent` con Tool Calling real, RAG léxico sobre ordenanzas y glosario validado `ES/QU/AY/EN/PT/FR` (0% alucinación, latencia <20ms). | **Gemini API (`google-genai`)** con Function Calling estricto y embeddings `pgvector`. | `AI_PROVIDER=mock\|gemini` |
| **`VisionAnalyzer`** | Analizador determinístico de frames/cámaras críticas de Puno/Juliaca con cálculo real de Índice de Congestión (0–100) y anonimización. | **YOLO11n / ALPR** en servidores Edge (Jetson) conectados a CCTV municipal RTSP. | `VISION_PROVIDER=mock\|yolo` |
| **`WeatherProvider`** | Perfil climático realista del Altiplano cacheado por corredor (Puno, Paucarcolla, Juliaca, Lago Titicaca). | **Open-Meteo API** en vivo (sin API key paga) + integración SENAMHI. | `WEATHER_PROVIDER=cached\|openmeteo` |

---

## 4. Stack Tecnológico Optimizado

### A. Frontend (`apps/web`)
* **Framework:** `Next.js` (App Router) + `TypeScript` (`"strict": true`) + `Tailwind CSS`.
* **Mapas:** **MapLibre GL JS** sobre estilos vectoriales abiertos (OSM/Carto/MapLibre), actualizando capas en vivo vía `source.setData()` sin provocar re-renders innecesarios en React.
* **Offline-First PWA:** `manifest.json`, `Service Worker` para cachear app shell y rutas base, e **`IndexedDB`** para cola de reportes cuando se pierde señal 3G/4G en el Altiplano.
* **Voz Accesible:** Web Speech API (reconocimiento y síntesis de voz del navegador para modo manos libres del conductor y consultas del pasajero).

### B. Backend (`apps/api`)
* **Framework:** **FastAPI (Python 3.12)** con `Pydantic v2`, `Pydantic Settings`, middleware de logging estructurado JSON con `X-Correlation-ID` y manejador global **RFC 7807 (`application/problem+json`)**.
* **Contratos Compartidos:** Esquema OpenAPI exportado automáticamente a `packages/contracts/openapi.json` para garantizar alineación estricta Backend ↔ Frontend.

---

## 5. Seguridad, Privacidad y Cumplimiento Normativo (Perú)

1. **Ley N° 29733 (Protección de Datos Personales):**
   - Telemetría ciudadana y reportes con identificadores rotativos anónimos (nunca vinculados al DNI).
   - El módulo de visión solo almacena métricas agregadas (`autos`, `combis`, `mototaxis`, `camiones`, `congestion_index`) y exige bandera de anonimización (`faces_blurred: true`, `plates_anonymized: true`).
2. **Control de Acceso por Roles (RBAC) + Modo Turista Sin Fricción:**
   - Roles diferenciados: `MUNICIPAL_ADMIN`, `TRAFFIC_OPERATOR`, `INSPECTOR`, `DRIVER`, `PASSENGER` y `TOURIST_GUEST` (acceso directo vía QR sin registro).
3. **Validación Geoespacial y Anti-Spam:**
   - Toda coordenada entrante se valida contra el bounding box oficial de la Región Puno (`lat: -17.3 a -13.0`, `lng: -71.2 a -68.8`); coordenadas fuera de rango devuelven error `422` RFC 7807.
   - Scoring de confianza para reportes ciudadanos basado en corroboración espacial, severidad y tasa límite por origen.
