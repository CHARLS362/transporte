---
name: hackathon-demo-readiness
tier: Tier 3 (P2 - Calidad y Demo)
description: Checklist pre-demo, auditoría de reglas del Concurso de Vibe Coding (ventana de commits 1:45 pm - 4:15 pm, CONCURSO_IA.md) y guion de sustentación técnica de 3 minutos ante el jurado.
---

# Preparación de Demo y Cumplimiento del Concurso (`Tier 3 / P2`)

## 1. Auditoría Obligatoria de Bases del Concurso
Antes de cada `git push` y obligatoriamente antes de las **4:15 pm**:
1. Confirmar que **todos los commits** estén dentro del horario oficial (**1:45 pm – 4:15 pm**).
2. Verificar que **`CONCURSO_IA.md`** en la raíz del repositorio contenga y esté actualizado con:
   - Inteligencia Artificial que usa.
   - Los Skills utilizados (Tier 1, Tier 2, Tier 3).
   - Historial completo y veraz de Prompts.
3. Confirmar cero código previo reutilizado y total dominio del código para la **sustentación técnica** ante el jurado.

## 2. Checklist de Verificación Técnica
- [ ] `python3 .agents/skills/puno-geo-domain/scripts/validate_geojson.py` → `[OK]` con `0` errores.
- [ ] `pytest` en `apps/api` → tests unitarios, contratos RFC 7807 y 15 evals multilingües en verde.
- [ ] `npm run typecheck && npm run build` en `apps/web` → 0 errores TypeScript.
- [ ] Endpoint `/health` activo + fallback `AI_PROVIDER=mock` / `VISION_PROVIDER=mock` comprobado sin internet.

## 3. Guion Técnico de Demo (3 Minutos — Ciclo Cerrado)
1. **0:00–0:45 — Municipalidad (`/municipal`):** Mostrar mapa MapLibre de Puno–Juliaca, ejecutar análisis de Visión IA CCTV y simular cierre de vía (Festividad Virgen de la Candelaria) con desvío calculado en vivo.
2. **0:45–1:40 — Pasajero UNAP (`/pasajero`) + Conductor (`/conductor`):** Enviar reporte por voz/texto en **Quechua** o **Español** (granizada en Paucarcolla `PE-3S` o recorte de ruta/medio pasaje UNAP); mostrar sincronización instantánea por WebSocket en el mapa municipal y alerta manos libres al conductor.
3. **1:40–2:30 — Turista QR (`/turista`):** Cambiar a inglés (`EN`), mostrar el **Escudo Aeropuerto Juliaca** ya activado por el incidente en `PE-3S`, consultar **Tarifa Justa (PEN/USD)**, verificar placa/lancha formal y activar **Ruta Peatonal Anti-Soroche**.
4. **2:30–3:00 — Sustentación Técnica:** Explicar Monolito Modular Clean Architecture, orquestación multi-agente (Supervisor + 5 agentes), RFC 7807, Ley N° 29733 y `CONCURSO_IA.md`.
