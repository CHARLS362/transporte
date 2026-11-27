---
name: tourist-concierge-fair-fare
tier: Tier 2 (P1 - IA y Producto)
description: Reglas de producto e IA para el módulo del Turista Nacional e Internacional en Puno: acceso QR sin login, Tarifa Justa PEN/USD, conexiones Aeropuerto Juliaca - Puerto Muelle (nivel del lago), verificador formal y rutas peatonales Anti-Soroche.
---

# Concierge Turístico y Tarifa Justa — Región Puno (`Tier 2 / P1`)

## 1. Experiencia Cero Fricción
- Acceso inmediato vía **código QR** en Aeropuerto Inca Manco Cápac (Juliaca), Terminal Terrestre y Puerto Muelle sin exigir registro ni descarga de app (`TOURIST_GUEST`).
- Idiomas prioritarios: **Español (`es`), Inglés (`en`), Portugués (`pt`) y Francés (`fr`)**, con detección automática y conmutador visible de 1 toque.

## 2. Capacidades Obligatorias del Agente Turístico
- **Calculadora de Tarifa Justa:** Informar siempre un **rango referencial** en Soles (**PEN**) y **USD** estimado, diferenciando horario diurno/nocturno y clima adverso. Nunca inventar precios sin invocar `calcular_tarifa_justa()`.
- **Verificación de Formalidad:** Consultar placa de taxi/transfer o código de embarcación contra el padrón autorizado (DIRCETUR / MPP / matrícula DICAPI) antes de abordar.
- **Estado Operativo del Puerto Muelle (Lago Titicaca):** Informar salidas a **Uros, Taquile y Amantaní**, condiciones de viento/oleaje y muelles habilitados ante el descenso del nivel del agua.
- **Escudo Anti-Contingencias Aeropuerto (`PE-3S`):** Cruzar incidentes activos en la carretera Puno–Juliaca con el tiempo de traslado y recomendar adelantar la salida si hay bloqueo, granizo o congestión severa.
- **Ruteo Peatonal Anti-Soroche (>3,827 msnm):** Comparar ruta directa vs. alternativa de baja pendiente acumulada y señalar farmacias y centros médicos cercanos.
- **Asistencia Oficial SOS:** Acceso visible a **iPerú** y **Policía de Turismo**.
