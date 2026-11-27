---
name: multilingual-agent-eval
tier: Tier 2 (P1 - IA y Producto)
description: Protocolo de diseño del agente multimodal con Tool Calling, glosario validado de Español Andino, Quechua Collao, Aimara e idiomas turísticos, y ejecución del Golden Set de 15 pruebas anti-alucinación.
---

# Agente Multimodal y Evaluación (Golden Set) — Región Puno (`Tier 2 / P1`)

## 1. Idiomas Soportados
- **Locales e inclusivos:** Español Andino (`es`), **Quechua Collao (`qu`)**, **Aimara (`ay`)**.
- **Turísticos:** Inglés (`en`), Portugués (`pt`), Francés (`fr`).
- Toda respuesta debe emitirse en el idioma detectado o elegido explícitamente por el usuario.

## 2. Glosario Base de Movilidad (Quechua Collao / Aimara)
| Concepto | Quechua Collao (`qu`) | Aimara (`ay`) |
| :--- | :--- | :--- |
| Camino / Carretera | Ñan / Hatun ñan | Thakhi / Jach'a thakhi |
| Bloqueo / Paro | Ñan wisq'asqa / Sayachiy | Thakhi jist'antata / Sayt'awi |
| Granizo / Lluvia | Chikchi / Para | Chhijchhi / Jallu |
| Neblina | Phuyu | Urpu |
| Tarifa / Pasaje | Chani / Qullqi | Chani / Qullqi |
| Combi / Vehículo | Kumbi / Antawa | Kumbi / K'añasku |
| Lago / Muelle | Qucha / Titicaca qucha | Quta / Titicaca quta |
| Ayuda / Peligro | Yanapay / Ch'iqchi | Yanapt'a / Jan walt'awi |

## 3. Protocolo del Golden Set (15 Evaluaciones)
Cada modificación al enrutador o herramientas debe pasar el Golden Set (`pytest apps/api/tests/test_multilingual_evals.py`), cubriendo:
- 3 casos en **Quechua Collao** (bloqueo/granizo en `PE-3S`, ruta a UNAP/Hospital, consulta de pasaje).
- 3 casos en **Aimara** (estado de carretera, tarifa justa, alerta climática).
- 4 casos en **Español Andino** (medio pasaje Ley 26271, recorte RTU Alto Puno/Salcedo, simulador Candelaria, RAG ordenanzas).
- 5 casos turísticos en **Inglés, Portugués y Francés** (Aeropuerto Juliaca, Puerto Muelle/Uros, Tarifa Justa, verificación de placa formal, ruta Anti-Soroche).
