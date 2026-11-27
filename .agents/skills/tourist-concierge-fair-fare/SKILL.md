---
name: tourist-concierge-fair-fare
description: Reglas de producto e IA para el módulo del Turista Nacional e Internacional en Puno: acceso QR sin login, tarifas justas, conexiones Aeropuerto Juliaca - Puerto Muelle y rutas peatonales anti-soroche.
---

# Concierge Turístico y Tarifa Justa — Región Puno

## 1. Experiencia Cero Fricción
- Acceso inmediato vía **código QR** en Aeropuerto Inca Manco Cápac (Juliaca), Terminal Terrestre y Puerto Muelle sin exigir registro ni descarga de app (`TOURIST_GUEST`).
- Idiomas prioritarios: **Español, Inglés, Portugués y Francés**, con detección automática del idioma del navegador o del audio de entrada.

## 2. Capacidades Obligatorias del Agente Turístico
- **Calculadora de Tarifa Justa:** Informar siempre un **rango referencial** en Soles (PEN) y USD estimado, diferenciando horario diurno/nocturno y condiciones climáticas. Nunca inventar precios sin consultar la tabla/herramienta `calcular_tarifa_justa()`.
- **Verificación de Formalidad:** Permitir consultar placa de taxi/transfer o código de embarcación contra el padrón autorizado antes de abordar.
- **Escudo Anti-Contingencias:** Cruzar rutas hacia el Aeropuerto de Juliaca con incidentes activos en la carretera `PE-3S` y recomendar tiempo extra de salida si hay congestión, granizada o bloqueo.
- **Ruteo Anti-Soroche:** Al calcular rutas peatonales en Puno (>3,827 msnm), ofrecer alternativa de menor pendiente acumulada y mostrar farmacias/centros médicos cercanos.
- **Asistencia Oficial:** Incluir acceso directo a **iPerú** y **Policía de Turismo** ante emergencias.
