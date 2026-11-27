---
name: puno-geo-domain
tier: Tier 1 (P0 - Core)
description: Estándares geoespaciales, proyecciones PostGIS y catálogo verificado de vías críticas, rutas RTU (UNAP, Alto Puno, Salcedo, Jayllihuaya) y nodos turísticos de la Región Puno. Usar al crear migraciones, datos semilla, cálculos de distancia o capas MapLibre.
---

# Dominio Geoespacial — Región Puno (`Tier 1 / P0`)

## 1. Reglas Obligatorias de Proyección y Validación
- **Intercambio GeoJSON/API:** **EPSG:4326 (WGS84)** (`[lng, lat]` en GeoJSON, `{lat, lng}` en payloads REST).
- **Cálculos de distancia/buffers en metros:** Proyectar a **EPSG:32719 (WGS 84 / UTM Zone 19S)**, usar PostGIS `GEOGRAPHY(Point, 4326)` o fórmula geodésica Haversine validada en dominio.
- **Validación obligatoria de Bounding Box (Región Puno):** `lat ∈ [-17.3, -13.0]` y `lng ∈ [-71.2, -68.8]`. Toda coordenada fuera de rango debe rechazarse con **HTTP 422 (RFC 7807)**.

## 2. Ejes, Rutas RTU y Nodos Críticos (Semillas y Demos)
- **Puno Centro (Plaza de Armas):** `-15.8402, -70.0219` (3,827 msnm — Av. El Sol, Av. La Torre, Av. Simón Bolívar, Jr. Deustua).
- **Ciudad Universitaria UNA-Puno:** `-15.8244, -70.0165` (Av. Floral / Jr. Selva Alegre — polo crítico de demanda estudiantil y medio pasaje Ley N° 26271).
- **Rutas Urbanas RTU de referencia:**
  - `RTU-02`: Alto Puno (`-15.8068, -70.0345`, 3,995 msnm) → UNAP → Centro → Villa del Lago.
  - `RTU-07`: Centro → Av. El Sol → Óvalo Salcedo / Tepro (`-15.8732, -70.0012`).
  - `RTU-11A`: UNAP (Jr. Selva Alegre) → Av. Floral → Av. Simón Bolívar → Centro.
  - `RTU-39`: Centro → Av. El Ejército → Jayllihuaya Paradero 16 (`-15.8915, -69.9850`).
- **Terminal Terrestre Puno:** `-15.8468, -70.0162`.
- **Puerto Muelle Puno (Lago Titicaca):** `-15.8358, -70.0137` (salidas a Uros, Taquile, Amantaní; monitorear descenso de nivel del agua y canales habilitados).
- **Corredor Crítico PE-3S:** Puno → Paucarcolla (`-15.7436, -70.0561`) → Caracoto (`-15.5664, -70.1021`) → Juliaca Centro (`-15.4997, -70.1333`) → **Aeropuerto Inca Manco Cápac** (`-15.4671, -70.1582`).
- **Corredores Turísticos y Frontera:** Sillustani (`-15.7219, -70.1583`), Chucuito (`-15.8936, -69.8889`), Desaguadero (`-16.5656, -69.0417`).

## 3. Reglas de Rendimiento y Verificación
- Crear índice `GIST` en toda columna geométrica PostGIS (`CREATE INDEX idx_geom ON tabla USING GIST (geom);`).
- Simplificar geometrías para señal 3G móvil con `ST_SimplifyPreserveTopology`.
- **Verificación obligatoria antes de commitear semillas:**
  ```bash
  python3 .agents/skills/puno-geo-domain/scripts/validate_geojson.py
  ```
- Referencia base disponible en `references/corredores_puno.geojson`.
