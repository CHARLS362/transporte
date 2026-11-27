# Plan 2: Arquitectura Técnica Integral (IA + Tiempo Real + Offline-First)

> [!NOTE]
> Esta arquitectura está diseñada bajo el principio **"Hackathon-Ready, Production-Scalable"**: permite desplegar un MVP funcional en horas usando contenedores ligeros, pero sus límites entre capas permiten escalar a nivel regional (Puno, Juliaca y provincias) sin reescribir el núcleo.

---

## 1. Diagrama de Arquitectura General

```mermaid
flowchart TB
    subgraph Clients["1. Canales y Clientes (Omnicanal + Offline-First)"]
        MuniWeb["Dashboard Municipal\n(Next.js + MapLibre GL)"]
        PWA["App PWA Pasajero / Conductor / Turista\n(Acceso QR sin registro + Service Worker)"]
        Bot["Bot WhatsApp / Telegram\n(Voz y Texto: ES / QU / AY / EN)"]
    end

    subgraph Edge["2. Ingesta de Datos y Sensores"]
        CCTV["Cámaras CCTV / Video\n(RTSP / MP4)"]
        GPS["Telemetría GPS\n(Unidades + Crowdsourcing)"]
        ExtAPI["APIs Externas\n(Clima SENAMHI/Open-Meteo, OSM)"]
    end

    subgraph Gateway["3. API Gateway & Tiempo Real"]
        API["FastAPI Backend\n(REST + WebSockets + SSE)"]
    end

    subgraph AI["4. Capa de Inteligencia Artificial"]
        Vision["Motor de Visión\n(YOLO11 + ALPR)"]
        Predict["Motor Predictivo\n(ETA, Congestión, Demanda)"]
        Agent["Orquestador de Agentes IA\n(Gemini API + Tool Calling + RAG)"]
    end

    subgraph Data["5. Capa de Datos y Eventos"]
        PG["PostgreSQL + PostGIS + pgvector\n(Geoespacial + Transaccional + RAG)"]
        Redis["Redis\n(Pub/Sub Tiempo Real + Caché + Streams)"]
        Storage["Object Storage (S3 / MinIO)\n(Evidencias, Frames, Audio)"]
    end

    Clients <--> API
    Edge --> API
    API <--> AI
    API <--> Data
    AI <--> Data
```

---

## 2. Flujo de Ciclo Cerrado en Tiempo Real (Caso de Uso Estrella)

Ejemplo: Un conductor o pasajero reporta por voz un bloqueo/granizada en la carretera Puno–Juliaca, y el sistema actualiza al instante a la Municipalidad y a todos los conductores en ruta.

```mermaid
sequenceDiagram
    actor User as Pasajero / Conductor
    participant Bot as PWA / WhatsApp
    participant API as Backend (FastAPI)
    participant AI as Agente IA (Gemini)
    participant DB as PostGIS + Redis
    participant Muni as Dashboard Municipal

    User->>Bot: Envía audio (ES/QU/AY): "Hay granizada fuerte en Paucarcolla"
    Bot->>API: POST /api/v1/incidents/voice (audio + lat/lng)
    API->>AI: Transcripción, extracción estructurada y severidad
    AI-->>API: JSON {tipo: "CLIMA_GRANIZO", severidad: "ALTA", tramo: "PE-3S"}
    API->>DB: Guarda geometría en PostGIS + publica evento en Redis Pub/Sub
    DB-->>Muni: WebSocket push: Alerta roja en mapa municipal + desvío sugerido
    API-->>Bot: Respuesta en voz/texto en el idioma del usuario + ruta segura
```

---

## 3. Desglose por Capas y Stack Recomendado

### A. Capa de Clientes (Frontend y Omnicanal)
- **Dashboard Municipal:** `Next.js 15` (App Router) + `TypeScript` + `Tailwind CSS` + **MapLibre GL JS** (open-source, sin costos prohibitivos de Google Maps) + **Deck.gl** para mapas de calor y flujos en tiempo real.
- **App Pasajero & Conductor:** **PWA (Progressive Web App)** con `Service Workers` + `IndexedDB` para modo **Offline-First** (cachea mapas base de Puno/Juliaca, rutas de combis y encola reportes si se pierde la señal 3G/4G).
- **Canal Cero-Fricción:** Integración de webhook para **WhatsApp Business / Telegram** (clave para adopción masiva en Puno).

### B. Capa de Backend y Tiempo Real
- **Framework:** **FastAPI (Python 3.12+)** — ideal porque unifica el backend web de alto rendimiento (async) con el ecosistema nativo de IA, visión por computadora y análisis geoespacial.
- **Tiempo Real:** WebSockets / Server-Sent Events (SSE) respaldados por **Redis Pub/Sub** para empujar posiciones de vehículos, alertas de congestión e incidentes sin recargar el navegador.
- **Ruteo Vial Real:** **OSRM** o **Valhalla** (sobre datos de OpenStreetMap de la Región Puno) para calcular rutas vehiculares y peatonales penalizando dinámicamente tramos bloqueados o congestionados.

### C. Capa de Inteligencia Artificial (3 Motores Especializados)
1. **Motor de Visión Computacional (`vision-service`):**
   - **Modelo:** `YOLO11n` / `YOLOv8n` (rápido incluso en CPU o GPU modesta durante la hackatón).
   - **Funciones:** Conteo y clasificación vehicular (`car`, `bus`, `truck`, `motorcycle`), estimación de densidad por carril y detección de incidentes/vehículos detenidos en zona rígida.
   - **Privacidad por Diseño:** Difuminado automático de rostros y placas antes de almacenar evidencia visual.
2. **Motor Predictivo (`ml-service`):**
   - **ETA y Congestión:** `LightGBM` / `XGBoost` entrenado con características temporales (hora, día de feria, festividad), climáticas (lluvia/granizo) y velocidad reciente del tramo.
   - **Fusión de Confianza (Anti-Spam):** Scoring bayesiano simple que valida reportes ciudadanos cruzándolos con reportes cercanos, velocidad GPS y datos de clima.
3. **Orquestador Agéntico Multimodal (`ai-agent-service`):**
   - **Modelo:** **Gemini API** (`google-genai` SDK) aprovechando comprensión nativa de **audio, imagen y texto** y **Function Calling (Tools)**.
   - **Herramientas (Tools) del Agente:** `buscar_rutas_puno()`, `consultar_clima_tramo()`, `reportar_incidente()`, `consultar_ordenanza_municipal()`, `simular_desvio()`, `calcular_tarifa_justa()`, `consultar_salidas_muelle()`, `verificar_operador_turistico()`.
   - **Multilingüismo:** Prompts de sistema y glosario regional validado para **Español Andino, Quechua Collao, Aimara** e idiomas turísticos (**Inglés, Portugués, Francés**).

### D. Capa de Datos (Geoespacial + Vectorial + Tiempo Real)
- **PostgreSQL 16** con dos extensiones clave (un solo motor, menos complejidad operativa):
  - **PostGIS:** Almacena rutas de transporte público (`LINESTRING`), paraderos (`POINT`), zonas rígidas/mercados (`POLYGON`) y consultas espaciales rápidas (`ST_DWithin`, `ST_Intersects`).
  - **pgvector:** Almacena embeddings de ordenanzas municipales, reglamentos del MTC y guías de transporte para RAG del copiloto municipal.
- **Redis 7:** Caché de última ubicación de vehículos (con TTL), colas de eventos (`Redis Streams`) y difusión `Pub/Sub` hacia WebSockets.

---

## 4. Seguridad, Privacidad y Cumplimiento Legal (Perú)

> [!WARNING]
> En proyectos públicos/municipales en Perú, ignorar la privacidad de datos resta puntos técnicos ante jurados exigentes.

- **Ley N° 29733 (Protección de Datos Personales):** Los datos de crowdsourcing de pasajeros y conductores se transmiten con IDs rotativos anónimos; nunca se almacena el historial personal de ubicación vinculado al DNI.
- **Anonimización en Edge/Visión:** Las cámaras procesan métricas agregadas (conteo y velocidad); solo se retienen frames con difuminado de rostros ante incidentes de seguridad.
- **Autenticación y Roles (RBAC):** JWT con roles diferenciados: `MUNICIPAL_ADMIN`, `TRAFFIC_OPERATOR`, `INSPECTOR`, `DRIVER`, `PASSENGER`, y modo invitado sin registro (`TOURIST_GUEST`) accesible vía QR en Aeropuerto, Terminal y Puerto Muelle.
- **Rate Limiting & Validación:** Protección contra spam de reportes falsos en endpoints públicos mediante límites por IP/dispositivo y validación cruzada por IA.

---

## 5. Estrategia de Despliegue: Hackatón vs. Producción

| Aspecto | Modo Hackatón (48h) | Modo Producción Regional (Municipalidad) |
| :--- | :--- | :--- |
| **Infraestructura** | `Docker Compose` local o 1 VM + Vercel (Frontend) + Supabase/Neon (PostGIS) | Kubernetes (GKE/Cloud Run) + Cloud SQL (PostGIS) + Memorystore (Redis) |
| **Visión IA** | Procesamiento de videos grabados de Puno/Juliaca + webcam en vivo | Edge devices (Jetson Nano/Orin) junto a cámaras municipales |
| **Observabilidad** | Logs estructurados JSON + endpoint `/health` | OpenTelemetry + Prometheus + Grafana + alertas PagerDuty |
| **Costo Estimado** | \$0 – \$10 USD (capas gratuitas + créditos) | Escalable por uso; bajo costo usando OSM/MapLibre y modelos ligeros |
