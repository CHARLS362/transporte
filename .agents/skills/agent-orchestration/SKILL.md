---
name: agent-orchestration
tier: Tier 2 (P1 - IA y Producto)
description: Arquitectura de orquestación multi-agente de AltiplanoFlow AI: patrón Supervisor + 5 Agentes Especializados, Tool Calling estricto sin alucinaciones, circuit-breaker de contingencia, Human-in-the-Loop municipal y trazabilidad completa.
---

# Orquestación Multi-Agente — AltiplanoFlow AI (`Tier 2 / P1`)

## 1. Patrón Oficial: Supervisor Router + Sub-Agentes Acotados
Prohibido construir un prompt gigante monolítico. Toda solicitud pasa por el **Supervisor Router**, que ejecuta en 3 pasos:
1. **Detección de contexto:** Identifica `role` (`municipal | passenger | driver | tourist`), `language` (`es | qu | ay | en | pt | fr`) e `intent`.
2. **Delegación a un único agente especializado** (ver `.agents/orchestration/runtime_agents.md`):
   - `RouteAdvisorAgent` → Rutas RTU, UNAP, ETA híbrido, paraderos y rutas peatonales Anti-Soroche.
   - `IncidentTriageAgent` → Clasificación de bloqueos, clima extremo (`PE-3S`), recorte de rutas RTU y denuncias de medio pasaje (Ley N° 26271) + scoring anti-spam.
   - `MunicipalAnalystAgent` → KPIs municipales, RAG sobre ordenanzas de Puno y propuesta de desvíos (Candelaria/obras/paros).
   - `DriverCopilotAgent` → Alertas manos libres de neblina/granizo, zonas rígidas, cocheras y demanda.
   - `TouristConciergeAgent` → Tarifa Justa PEN/USD, verificación formalidad (placas/lanchas DICAPI), salidas Puerto Muelle y Escudo Aeropuerto Juliaca.
3. **Consolidación y Trazabilidad:** Devuelve respuesta en el idioma del usuario junto a `agent_used`, `tools_called`, `confidence` y `provider_mode` (`gemini | deterministic_fallback`).

## 2. Guardrails Obligatorios
- **Cero Alucinación Factual:** Ningún agente puede inventar tarifas, placas, horarios de lanchas ni artículos de ordenanzas; toda cifra o estado debe provenir de una herramienta de dominio verificada.
- **Circuit Breaker (<3s):** Si `GeminiProvider` falla por red, timeout o cuota, conmutar automáticamente al `DeterministicPunoAgent` conservando la ejecución real de herramientas de dominio.
- **Human-in-the-Loop (HITL):** Los cierres viales y publicación oficial de desvíos municipales requieren confirmación explícita de un operador `MUNICIPAL_ADMIN` o `TRAFFIC_OPERATOR`.
- **Privacidad Ley N° 29733:** Nunca enviar DNI ni datos personales identificables en prompts a LLMs externos.

## 3. Artefactos Relacionados
- Directorio maestro: `.agents/AGENTS.md`
- Grafo declarativo: `.agents/orchestration/orchestration.yaml`
- Contratos de agentes: `.agents/orchestration/runtime_agents.md`
