---
name: ai-vision-pipeline
tier: Tier 2 (P1 - IA y Producto)
description: Reglas de procesamiento de video y frames para conteo vehicular, cálculo estandarizado del Índice de Congestión (0-100), anonimización obligatoria Ley N° 29733 y adaptador determinístico sin GPU.
---

# Pipeline de Visión Computacional — AltiplanoFlow AI (`Tier 2 / P1`)

## 1. Contrato de Salida Estandarizado
Todo adaptador que implemente `VisionAnalyzer` (`Yolo11VisionAnalyzer` o `MockCCTVVisionAnalyzer`) debe devolver:
- `camera_id`, `location_name`, `lat`, `lng` (validados dentro del bounding box de Puno).
- `counts`: `{ "autos": int, "combis": int, "mototaxis": int, "camiones": int }`.
- `congestion_index`: entero normalizado `0..100` con ponderación vial de Puno (`camion=2.4`, `combi=1.8`, `auto=1.0`, `mototaxi=0.75`).
- `level`: `FLUIDO` (`0–39`), `LENTO` (`40–69`), `COLAPSADO` (`70–100`).
- `rigid_zone_violations`: conteo de vehículos detenidos en zona rígida.
- `privacy`: `{ "faces_blurred": true, "plates_anonymized": true, "law_compliance": "Ley N° 29733" }`.

## 2. Privacidad por Diseño (Ley N° 29733)
- Nunca almacenar frames crudos con rostros o placas legibles de particulares sin difuminado previo.
- Transmitir al dashboard municipal únicamente métricas agregadas y metadata anonimizada.

## 3. Resiliencia Operativa
- Controlar el proveedor con `VISION_PROVIDER=mock|yolo`.
- Si no hay GPU o pesos de `YOLO11n` disponibles en entorno local/concurso, operar en modo determinístico validado sobre cámaras críticas de Puno/Juliaca o estadísticas de imagen subida sin lanzar errores `500`.
