# Plan 1: Ideas y Soluciones Reales con IA — Transporte en la Región Puno

> [!IMPORTANT]
> **Propuesta de Valor Central ("AltiplanoFlow AI"):** Plataforma integral de movilidad inteligente, inclusiva (**Español / Quechua Collao / Aimara / Inglés / Portugués / Francés**) y resiliente al Altiplano, diseñada para los dolores verificables de la Región Puno: el transporte urbano RTU (con énfasis en **UNAP, Alto Puno, Salcedo y Jayllihuaya**), el corredor interprovincial **Puno–Juliaca (PE-3S)** y carreteras de alta siniestralidad, el **Aeropuerto Inca Manco Cápac** y el **Lago Titicaca (Puerto Muelle)**.

---

## 1. Diagnóstico Real y Verificable de la Problemática en Puno

Una solución competitiva para la Región Puno debe atacar problemas concretos y cotidianos, no abstracciones genéricas:

| Dimensión | Realidad Verificada en la Región Puno | Impacto Directo |
| :--- | :--- | :--- |
| **Transporte Urbano RTU y UNAP** | Incumplimiento y **recorte arbitrario de rutas** (RTU-02, RTU-07, RTU-11A, RTU-39, RTU-41) dejando desatendidos **Alto Puno, Salcedo y Jayllihuaya**; resistencia a respetar el **medio pasaje universitario y escolar (Ley N° 26271)**; paraderos informales en exteriores de Ciudad Universitaria (**UNA-Puno**); mototaxis sin tarifa transparente. | Sobrecosto familiar y estudiantil, largas esperas inciertas, conflictos recurrentes con Indecopi/MPP y congestión en accesos a la UNAP. |
| **Infraestructura y Congestión** | Centro histórico de Puno con calles estrechas; mercados y óvalos saturados en Juliaca (Av. Circunvalación, Mercado Túpac Amaru); cuellos de botella en la **PE-3S** y colapsos durante la **Festividad de la Virgen de la Candelaria**, ferias y obras. | Pérdida de 40–90 min/día y planes de desvío reactivos que saturan vías alternas. |
| **Seguridad Vial Interprovincial y Clima** | Altísima siniestralidad en **Juliaca–Arequipa** (Santa Lucía, Lampa, Ventilla), **Juliaca–Puno (PE-3S)** y **Vía Interoceánica** (Azángaro, Macusani, Sandia); minivanes informales sin control de aforo/fatiga; altitud (>3,827 msnm) con granizadas, heladas, neblina densa y bloqueos/paros. | Accidentes fatales evitables y viajeros/turistas varados sin alertas oficiales oportunas. |
| **Transporte Lacustre (Lago Titicaca)** | **Descenso crítico del nivel del agua** y sedimentación en la bahía interior de Puno; muelles fijos (Puerto Muelle, Banchero Rossi) con dificultades de embarque y canales obstruidos hacia **Uros, Taquile y Amantaní**. | Incertidumbre operativa en salidas, mayores costos, aislamiento insular y riesgo para la cadena turística. |
| **Inclusión y Conectividad** | Zonas periurbanas y rurales con señal 3G/4G intermitente; población quechuahablante y aimarahablante; alta penetración móvil gama media/baja. | Apps pesadas o solo en español/texto fracasan en adopción real. |
| **Gestión Municipal** | Fiscalización manual con poco personal, ausencia de trazabilidad GPS abierta, denuncias sin geolocalización verificable y cruces lentos de ordenanzas municipales. | Decisiones reactivas en vez de preventivas y baja efectividad sancionadora. |
| **Movilidad Turística** | Desconexión entre Aeropuerto Juliaca, Terminal Terrestre, hoteles y Puerto Muelle; cobros abusivos a visitantes; mal de altura (**soroche**) al caminar pendientes pronunciadas en Puno. | Pérdida de vuelos por bloqueos en PE-3S, inseguridad en transporte informal y deterioro de la imagen turística. |

---

## 2. Soluciones Reales por Actor (4 Pilares Integrados en Ciclo Cerrado)

```mermaid
flowchart TD
    Core["Núcleo Multi-Agente Geoespacial\n(Orquestador IA + Telemetría + Visión + Clima + Crowdsourcing)"]

    Core --> Muni["1. Municipalidad / Autoridades\nCentro de Control, Desvíos y Fiscalización"]
    Core --> User["2. Pasajero Urbano y Universitario (UNAP)\nRutas RTU, Medio Pasaje y Voz ES/QU/AY"]
    Core --> Driver["3. Conductores Diarios\nCopiloto Vial del Altiplano (Manos Libres)"]
    Core --> Tourist["4. Turista Nacional e Internacional\nAcceso QR, Tarifa Justa y Anti-Soroche"]

    Muni -- "Desvíos Candelaria/paros y sanciones" --> Core
    User -- "Denuncias medio pasaje, recorte RTU y GPS" --> Core
    Driver -- "Alertas granizo, neblina, bloqueos y baches" --> Core
    Tourist -- "Demanda aeropuerto/muelle y formalidad" --> Core
```

### Pilar A: Municipalidad (Gerencia de Transportes y Seguridad Vial)
1. **Centro de Control de Tráfico con Visión IA (CCTV / Frames):** Conteo vehicular por tipo (`auto`, `combi`, `mototaxi`, `camión`), **Índice de Congestión (0–100)**, detección en zona rígida y anonimización obligatoria (**Ley N° 29733**).
2. **Simulador IA de Desvíos (Candelaria, Obras y Paros):** Cierre interactivo de calles en MapLibre (ej. Jr. Deustua, Av. El Sol, Av. La Torre) con cálculo de saturación en vías alternas y difusión inmediata por WebSocket a los demás actores.
3. **Mapa de Fiscalización Ciudadana y Formalidad:** Consolida denuncias geolocalizadas de **recorte de ruta RTU**, **incumplimiento de medio pasaje (Ley N° 26271)** y verificación ALPR/placa contra padrón autorizado.
4. **Copiloto Analítico Municipal (RAG sobre Ordenanzas):** Consulta inmediata en lenguaje natural sobre ordenanzas locales, zonas rígidas, RNAT y estadísticas de incidentes.

### Pilar B: Usuario de Transporte Público y Comunidad UNAP
1. **Asistente Multimodal Inclusivo (`ES / QU / AY`):** Consultas y reportes por voz/texto en Español, Quechua Collao y Aimara sobre rutas RTU, paraderos hacia Ciudad Universitaria UNAP, hospitales y estado de vías.
2. **Rutas RTU con ETA Híbrido y Tarifa Transparente:** Muestra recorrido oficial completo (RTU-02 Alto Puno, RTU-07 Salcedo, RTU-11A UNAP, RTU-39 Jayllihuaya), ETA estimado sin depender 100% de GPS en combis, nivel de llenado y **tarifa oficial adulto vs. medio pasaje universitario/escolar**.
3. **Escudo Ciudadano ("Viaje Seguro" + Denuncia en 2 Toques):** Verificador de placa antes de subir y reporte rápido geolocalizado (incluso offline con cola `IndexedDB`) ante recorte de ruta, sobrecarga o negativa de medio pasaje.

### Pilar C: Conductores Diarios (Particulares, Taxis, Mototaxis y Carga)
1. **Copiloto Vial del Altiplano (Alertas Tempranas de Clima y Siniestralidad):** Fusión de clima (Open-Meteo / caché resiliente) + reportes validados de neblina densa, granizada en Paucarcolla (`PE-3S`), heladas en ruta Juliaca–Arequipa, baches y bloqueos.
2. **Modo Manos Libres y Zonas Rígidas:** Botones grandes (`>=56x56 px`), reporte en 1 toque/voz y alertas antes de ingresar a zonas rígidas o vías cerradas por la Municipalidad.
3. **Estacionamiento y Mapa de Calor de Demanda:** Predicción de cocheras en el centro de Puno y focos de demanda (salida UNAP, Terminal Terrestre, Mercado Túpac Amaru, Aeropuerto).

### Pilar D: Turista Nacional e Internacional (Cero Fricción vía QR)
1. **Acceso Instantáneo QR (`TOURIST_GUEST`) en `EN / ES / PT / FR`:** Sin registro ni descarga de app, pensada para QR en Aeropuerto Inca Manco Cápac, Terminal Terrestre y Puerto Muelle.
2. **Planificador "Puerta a Isla" + Estado del Lago Titicaca:** Conecta Aeropuerto Juliaca ↔ Puno ↔ **Puerto Muelle (Uros, Taquile, Amantaní)** ↔ Sillustani ↔ Desaguadero, informando **muelles habilitados ante descenso del nivel del lago**, viento y oleaje.
3. **Calculadora de Tarifa Justa (PEN / USD) y Verificador Formal:** Rango justo según ruta, horario diurno/nocturno y clima + verificación de placa de taxi/transfer o código de embarcación DICAPI.
4. **Escudo Anti-Contingencias de Vuelo (`PE-3S`) + Ruteo Peatonal Anti-Soroche:** Alerta automática ante bloqueos/granizo hacia el Aeropuerto Juliaca y rutas peatonales de **baja pendiente** a >3,827 msnm señalando farmacias, centros de salud y botón directo **iPerú / Policía de Turismo**.

---

## 3. Estrategia de Alcance: MVP de Concurso (<2h) vs. Escalamiento Regional

> [!TIP]
> **Lección de viabilidad:** En una competencia con cierre estricto de commits (`1:45 pm – 4:15 pm`), el éxito depende de construir un **MVP vertical completo en ciclo cerrado** con puertos desacoplados, dejando lista la hoja de ruta a producción sin arrastrar dependencias bloqueantes.

| Eje | MVP Concurso (Hoy — 100% Demostrable y Resiliente) | Evolución Producción Regional (3–12 meses) |
| :--- | :--- | :--- |
| **Geoespacial y Mapa** | MapLibre GL + GeoJSON real validado de Puno/Juliaca/UNAP/Titicaca + cálculo geodésico en dominio. | PostGIS 16 con índices `GIST`, grafo OSRM/Valhalla Perú y actualización continua OSM. |
| **Tiempo Real** | WebSocket Hub nativo (`FastAPI`) + PWA Offline (`Service Worker` + `IndexedDB`). | Redis Pub/Sub + Streams en clúster + canal oficial WhatsApp Business API. |
| **IA y Orquestación** | Orquestador Multi-Agente con Tool Calling (Gemini API opcional + adaptador determinístico cero-alucinación). | Gemini + RAG sobre `pgvector` + modelos de voz afinados con hablantes nativos Quechua/Aimara. |
| **Visión y Clima** | `VisionAnalyzer` dual (análisis de frames/cámaras + anonimización Ley 29733) + Open-Meteo / caché Altiplano. | Edge AI (`YOLO11` en Jetson) sobre CCTV municipal RTSP + integración SENAMHI. |

### Métricas de Impacto Esperadas (Sustentación)
- **-25% a -35%** en tiempo de respuesta municipal ante bloqueos, granizadas y congestión en horas punta.
- **+70%** en trazabilidad de denuncias ciudadanas por recorte de rutas RTU e incumplimiento de medio pasaje UNAP.
- **-40%** en incidentes de sobreprecio o pérdida de vuelos por contingencias en la vía `PE-3S`.
- **+60%** en accesibilidad de información vial para población quechuahablante y aimarahablante.
