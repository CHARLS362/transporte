# Plan 5: Análisis de Viabilidad y Estrategia de Orquestación de Agentes

> [!IMPORTANT]
> Este análisis evalúa con rigor qué partes de **AltiplanoFlow AI** son **100% viables hoy** dentro de la ventana oficial del concurso (**1:45 pm – 4:15 pm**), cuáles requieren **adaptadores de contingencia**, y cómo se orquestan los agentes para maximizar velocidad, calidad y sustentabilidad técnica ante el jurado.

---

## 1. Matriz de Viabilidad (Concurso Hoy vs. Operación Real en Puno)

| Componente | Viabilidad Concurso (<2h) | Viabilidad Puno Real (3–12m) | Decisión Arquitectónica |
| :--- | :---: | :---: | :--- |
| **Monolito Modular FastAPI + Clean Architecture + RFC 7807** | **Alta (95%)** | **Alta (100%)** | **Construir completo.** Garantiza orden, mantenibilidad y sólida sustentación técnica. |
| **Mapa MapLibre GL + GeoJSON real (Puno, Juliaca, UNAP, Titicaca)** | **Alta (95%)** | **Alta (100%)** | **Construir completo.** Sin dependencia de llaves pagas y validado con `validate_geojson.py`. |
| **Modo Turista QR (`EN/ES/PT/FR`) + Tarifa Justa + Anti-Soroche** | **Alta (95%)** | **Alta (95%)** | **Construir completo.** Cero fricción y alto impacto regional inmediato. |
| **Transporte Urbano RTU + Medio Pasaje UNAP + Offline PWA (`IndexedDB`)** | **Alta (90%)** | **Alta (90%)** | **Construir completo.** Ataca el problema diario más reconocido por el jurado local. |
| **Simulador de Desvíos (Candelaria / Obras / Paros) + WebSocket** | **Alta (90%)** | **Alta (90%)** | **Construir completo.** Sobre corredores reales en MVP; enchufable a OSRM en producción. |
| **Orquestador Multi-Agente (`ES/QU/AY/EN/PT/FR`) + RAG Ordenanzas** | **Alta (85%)** | **Media-Alta (80%)** | **Construir con adaptador dual:** Gemini API opcional + motor determinístico con Tool Calling real y glosario validado (evita alucinaciones y cortes de red). |
| **Visión IA CCTV + Anonimización Ley N° 29733** | **Media-Alta (80%)** | **Media (70%)** | **Construir detrás de `VisionAnalyzer`:** análisis determinístico/frame real en demo sin requerir GPU; escalable a YOLO11 Edge sobre RTSP municipal. |
| **Clima Altiplano en Vivo** | **Alta (90%)** | **Alta (95%)** | **Adaptador Open-Meteo + caché resiliente** (evita depender de SENAMHI sin API estable). |
| **PostGIS + pgvector + Redis en Docker** | **Media (55%)** | **Alta (100%)** | **Entregar `docker-compose.yml` listo**, pero correr el MVP local con adaptador en memoria para arranque en <5s y cero bloqueos de contenedores. |
| **LightGBM ETA + OSRM compilado + WhatsApp Business API oficial** | **Baja (10%)** | **Media (65%)** | **Fuera del MVP de 2h** (requieren datasets históricos inexistentes hoy o aprobaciones externas de Meta). Reemplazados por ETA híbrido transparente y PWA cero-fricción. |

**Veredicto general de viabilidad:** **8.8 / 10** aplicando la arquitectura híbrida con adaptadores duales. Intentar levantar toda la infraestructura de 48h sin este desacople reduciría la probabilidad de demo exitosa a <20%.

---

## 2. Arquitectura de Orquestación en Dos Planos

Para evitar caos tanto al programar con IA como al operar el producto, se separan explícitamente **dos planos de orquestación** (formalizados en [`.agents/orchestration/orchestration.yaml`](../.agents/orchestration/orchestration.yaml)):

### Plano 1: Orquestación de Agentes de Desarrollo (Build-Time — Vibe Coding)
Define en qué orden trabajan los roles de ingeniería asistidos por IA y qué skills carga cada uno sin pisarse archivos:
1. **`geo-architect`** (carga `puno-geo-domain`) → valida `data/seeds/` y contratos espaciales.
2. **`backend-engineer`** (carga `clean-fastapi-module`, `agent-orchestration`, `ai-vision-pipeline`) → construye `apps/api/src/` y exporta `packages/contracts/openapi.json`.
3. **`frontend-engineer`** (carga `maplibre-command-ui`, `tourist-concierge-fair-fare`) → construye `apps/web/` consumiendo contratos estrictos.
4. **`qa-eval-guardian`** (carga `multilingual-agent-eval`, `hackathon-demo-readiness`) → ejecuta `validate_geojson.py`, `pytest`, Golden Set de 15 evals, `typecheck`, verifica `CONCURSO_IA.md` y habilita el `git push` antes de las **4:15 pm**.

### Plano 2: Orquestación de Agentes en Producción (Run-Time — Producto)
En lugar de un prompt monolítico propenso a alucinar, un **Supervisor Router** clasifica rol + idioma + intención y delega a uno de **5 agentes acotados**, cada uno con su conjunto mínimo de herramientas de dominio:
- **Regla de Oro Anti-Alucinación:** Ningún agente puede inventar tarifas, placas autorizadas, horarios de lanchas ni ordenanzas; todo dato factual proviene de herramientas verificadas del dominio.
- **Circuit Breaker:** Si el proveedor LLM externo (`Gemini`) falla por red, cuota o latencia (>3s), conmuta automáticamente en <50ms al `DeterministicPunoAgent` conservando Tool Calling y formato multilingüe.
- **Human-in-the-Loop Municipal:** El `MunicipalAnalystAgent` **sugiere** desvíos ante cierres/paros, pero la publicación oficial del desvío requiere confirmación explícita del operador municipal.
