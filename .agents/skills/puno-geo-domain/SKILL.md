---
name: puno-geo-domain
description: Estándares geoespaciales, proyecciones PostGIS y catálogo de vías críticas de la Región Puno. Usar al crear migraciones geoespaciales, datos semilla, cálculos de distancia o capas de MapLibre.
---

# Dominio Geoespacial — Región Puno

## 1. Reglas Obligatorias de Proyección (PostGIS)
- Almacenar geometrías de intercambio en **EPSG:4326 (WGS84)** (`GEOGRAPHY(Point, 4326)` o `GEOMETRY`).
- Para cálculos precisos de distancia en metros, buffers o áreas en Puno, proyectar a **EPSG:32719 (WGS 84 / UTM Zone 19S)** o usar el tipo `GEOGRAPHY`.
- Validar siempre que las coordenadas pertenezcan al bounding box de la Región Puno (`lat: -17.3 a -13.0`, `lng: -71.2 a -68.8`).

## 2. Ejes y Puntos Críticos de Referencia (Seeds y Demos)
- **Puno Centro:** `-15.8402, -70.0219` (Av. El Sol, Av. La Torre, Av. Simón Bolívar, Jr. Deustua, Terminal Terrestre).
- **Puerto Muelle Puno (Lago Titicaca):** `-15.8358, -70.0137` (salidas a Islas Uros, Taquile, Amantaní).
- **Juliaca Centro:** `-15.4997, -70.1333` (Av. Circunvalación, Mercado Túpac Amaru, Salida a Puno/Cusco/Huancané).
- **Aeropuerto Inca Manco Cápac (Juliaca):** `-15.4671, -70.1582`.
- **Corredor Crítico PE-3S:** Tramo Puno – Paucarcolla – Caracoto – Juliaca (~44 km).
- **Corredores Turísticos:** Sillustani (`-15.7219, -70.1583`), Chucuito (`-15.8936, -69.8889`), Desaguadero (`-16.5656, -69.0417`).

## 3. Reglas de Rendimiento
- Crear índice `GIST` en toda columna geométrica (`CREATE INDEX idx_geom ON tabla USING GIST (geom);`).
- Retornar GeoJSON simplificado (`ST_SimplifyPreserveTopology`) para capas de mapa en dispositivos móviles con señal 3G.
