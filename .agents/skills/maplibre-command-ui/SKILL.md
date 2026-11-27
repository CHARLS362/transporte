---
name: maplibre-command-ui
description: Estándares de interfaz geoespacial con MapLibre GL JS y Deck.gl, accesibilidad de alto contraste para el Altiplano (WCAG AAA) y modo offline-first PWA.
---

# Diseño UI Geoespacial y Offline-First (MapLibre)

## 1. Principios de Diseño Visual en Puno
- **Alto contraste solar (WCAG AAA):** Priorizar texto nítido y botones de mínimo `56x56 px` en vistas móviles de pasajero y conductor.
- **Modo oscuro antirreflejo:** Obligatorio en el Dashboard Municipal y en el Copiloto Vial nocturno/neblina.
- **Semántica de tráfico uniforme:** Fluido (`#10B981`), Lento (`#F59E0B`), Colapsado/Bloqueo (`#EF4444`), Acento Titicaca (`#0284C7`).

## 2. Rendimiento y Resiliencia
- Usar **MapLibre GL JS** con estilos vectoriales ligeros; nunca depender de APIs propietarias con costos bloqueantes.
- Mantener estado en tiempo real desacoplado de React (actualizar fuentes GeoJSON de MapLibre directamente vía `source.setData()` para evitar re-renders innecesarios).
- Mostrar siempre un indicador de conectividad (`Online / Offline`) y encolar reportes en `IndexedDB` si se pierde señal 3G/4G.
