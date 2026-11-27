# Especificación de Agentes en Tiempo de Ejecución (Run-Time Orchestration)

Este documento define el contrato exacto del **Supervisor Router** y los **5 Agentes Especializados** que operan dentro de `apps/api/src/modules/assistant/`.

---

## 1. Flujo de Decisión del Supervisor

```mermaid
flowchart TD
    Req["Request Multimodal\n{text/audio_transcript, role, lang, lat, lng}"] --> Val["Validación Previa\n(Bbox Puno + Sanitización PII)"]
    Val --> Router["Supervisor Router\n(Detección idioma ES/QU/AY/EN/PT/FR + intención)"]
    Router -->|Rutas RTU / UNAP / Anti-Soroche| A1["RouteAdvisorAgent"]
    Router -->|Bloqueo / Granizo / Medio Pasaje / Recorte| A2["IncidentTriageAgent"]
    Router -->|KPIs / Ordenanzas RAG / Desvíos / CCTV| A3["MunicipalAnalystAgent"]
    Router -->|Clima PE-3S / Zonas Rígidas / Cocheras| A4["DriverCopilotAgent"]
    Router -->|Tarifa Justa / Formalidad / Muelle / Vuelo| A5["TouristConciergeAgent"]

    A1 & A2 & A3 & A4 & A5 --> CB{"¿Proveedor Gemini\nactivo y <3s?"}
    CB -- Sí --> Gem["Redacción asistida Gemini\n(solo con outputs de Tools)"]
    CB -- No --> Det["Plantilla Multilingüe Determinística\n(Fallback 0ms / 0% alucinación)"]
    Gem & Det --> Res["Respuesta Auditada\n{reply, lang, agent_used, tools_called, data}"]
```

---

## 2. Contratos de los 5 Agentes Especializados

### 1. `RouteAdvisorAgent`
- **Actores:** Pasajero urbano / Universitario UNAP / Turista peatonal.
- **Herramientas exclusivas:**
  - `buscar_rutas_rtu(origin, destination)` → consulta rutas RTU reales (`RTU-02`, `RTU-07`, `RTU-11A`, `RTU-39`), ETA híbrido, nivel de llenado y tarifa adulto vs. **medio pasaje S/ 0.50**.
  - `consultar_paraderos_cercanos(lat, lng, radius_m)` → paraderos oficiales ordenados por distancia geodésica.
  - `calcular_ruta_anti_soroche(origin, destination)` → compara desnivel acumulado (pendiente %) y ubica farmacias/centros médicos a >3,827 msnm.
- **Regla anti-alucinación:** Nunca inventa números de línea RTU fuera del catálogo semilla/PostGIS.

### 2. `IncidentTriageAgent`
- **Actores:** Pasajero, Conductor y Municipalidad.
- **Herramientas exclusivas:**
  - `reportar_incidente(category, description, lat, lng, line_code?, plate?)` → categoriza en `CLIMA_GRANIZO`, `CLIMA_NEBLINA`, `BLOQUEO_PARO`, `BACHE`, `RECORTE_RUTA`, `MEDIO_PASAJE` o `CONGESTION`.
  - `evaluar_confianza_antispam(lat, lng, category)` → asigna puntaje `0.0–1.0` cruzando cercanía espacial y reportes recientes.
  - `publicar_alerta_realtime(incident)` → difunde evento `incident.created` por WebSocket y dispara recálculo del **Escudo Aeropuerto** si afecta `PE-3S`.

### 3. `MunicipalAnalystAgent`
- **Actores:** Operador de tráfico y Gerencia de Transportes.
- **Herramientas exclusivas:**
  - `consultar_kpis_municipales()` → congestión promedio, incidentes activos, denuncias de medio pasaje y recorte RTU.
  - `consultar_ordenanza_rag(query)` → recupera citas verificadas de **Ley N° 26271**, **Ordenanza MPP abandono de ruta**, **Zonas Rígidas Centro Histórico**, **DS-017-2009-MTC** y **Ley N° 29733**.
  - `simular_desvio_vial(closed_corridor, reason)` → calcula saturación estimada en vías alternas (ej. Av. Costanera / Circunvalación durante la Candelaria).
  - `analizar_camara_cctv(camera_id)` → invoca `VisionAnalyzer` con anonimización garantizada.
- **Regla Human-in-the-Loop:** La simulación retorna `requires_operator_confirmation: true` antes de publicar un desvío oficial a toda la ciudad.

### 4. `DriverCopilotAgent`
- **Actores:** Conductores particulares, taxis, mototaxis y carga.
- **Herramientas exclusivas:**
  - `consultar_clima_corredor(corridor_id)` → alertas de neblina densa, granizada o helada con velocidad máxima recomendada.
  - `consultar_zonas_rigidas(lat, lng)` → aviso preventivo antes de ingresar a zonas restringidas del centro histórico.
  - `consultar_cocheras_y_demanda()` → disponibilidad estimada de estacionamiento y zonas de alta demanda (UNAP, Terminal Terrestre, Mercado Túpac Amaru).
- **Regla UX:** Respuestas ultracortas (<= 22 palabras) aptas para lectura por voz manos libres (`speechSynthesis`).

### 5. `TouristConciergeAgent`
- **Actores:** Turistas nacionales e internacionales vía QR (`TOURIST_GUEST`).
- **Herramientas exclusivas:**
  - `calcular_tarifa_justa(route_key, mode, is_night, adverse_weather)` → rango exacto en **PEN** y **USD** sin inventar tarifas.
  - `verificar_operador_formal(code)` → valida placa de taxi/transfer o código de embarcación DICAPI.
  - `consultar_salidas_muelle()` → horarios hacia Uros, Taquile y Amantaní, estado del viento/oleaje y muelles habilitados ante nivel del Lago Titicaca.
  - `evaluar_escudo_aeropuerto()` → estima demora real hacia el **Aeropuerto Inca Manco Cápac** cruzando incidentes activos en `PE-3S` y entrega teléfonos oficiales **iPerú / Policía de Turismo**.
