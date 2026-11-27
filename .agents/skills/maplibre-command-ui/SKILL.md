---
name: maplibre-command-ui
tier: Tier 1 (P0 - Core)
description: Estándares de interfaz geoespacial con MapLibre GL JS, accesibilidad WCAG AAA para radiación solar del Altiplano, diseño móvil manos libres y modo offline-first PWA con IndexedDB.
---

# Diseño UI Geoespacial y Offline-First con MapLibre (`Tier 1 / P0`)

## 1. Principios de Diseño Visual en Puno (>3,827 msnm)
- **Alto Contraste Solar (WCAG AAA):** Tipografía nítida y botones táctiles mínimo `56x56 px` en vistas móviles (`/pasajero`, `/conductor`, `/turista`).
- **Modo Oscuro Antirreflejo:** Obligatorio en el Centro de Comando Municipal (`#0F172A`) y en el Copiloto Vial nocturno/neblina (`#0B1120`).
- **Semántica cromática uniforme:** Fluido (`#10B981`), Lento (`#F59E0B`), Colapsado/Bloqueo (`#EF4444`), Acento Titicaca (`#0284C7`), Dorado Altiplano (`#D97706`).

## 2. Rendimiento Geoespacial y Resiliencia Offline
- Usar **MapLibre GL JS** con estilos vectoriales abiertos; prohibido introducir dependencias de pago bloqueantes.
- Desacoplar actualizaciones en tiempo real del árbol de React: actualizar capas GeoJSON en vivo mediante `map.getSource(id).setData(geojson)` al recibir eventos WebSocket.
- Incluir indicador visible de estado (`Online / Offline`), `Service Worker` para cachear app shell/rutas base y cola en **`IndexedDB`** que sincroniza reportes automáticamente al recuperar señal 3G/4G.
- Mantener `"strict": true` en TypeScript y prohibir `any`.
