"use client";

import maplibregl, { type GeoJSONSource, type Map as MapaML } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import { ESTADO_RUTA_COLOR, SEVERIDAD_COLOR, type EstadoRuta, type EventoVial, type Severidad, type TipoEvento } from "@/lib/api";
import { VISTAS, type Vista } from "@/lib/ciudades";
import { crearFlota, posicionesFlota, type Vehiculo } from "@/lib/flota";
import { iconoDataUrl } from "@/lib/iconos";

const TIPOS: TipoEvento[] = ["bloqueo", "accidente", "granizo", "neblina", "helada", "obra", "congestion", "otro"];
/** Íconos de puntos de interés generados por Codex (public/assets/poi), coloreados al cargarlos. */
const POIS: Record<string, string> = { terminal: "terminal", aeropuerto: "aeropuerto", muelle: "muelle", paradero: "paradero" };
const ALTURA_M: Record<Severidad, number> = { baja: 70, media: 140, alta: 240, critica: 340 };

/** Color por estado de la ruta; si fluye, color de su categoría. */
const COLOR_RUTA: maplibregl.ExpressionSpecification = ["match", ["get", "estado"],
  "interrumpida", ESTADO_RUTA_COLOR.interrumpida, "lenta", ESTADO_RUTA_COLOR.lenta,
  ["match", ["get", "category"], "interprovincial", "#C47F0A", "urbano", "#2E6FA8", "lacustre", "#0E8FC7", "turistico", "#6B7F94", "#2E6FA8"]];

// Secuencia de guiones para el flujo animado sobre las rutas (dasharray por pasos).
const FLUJO: number[][] = [[0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1], [2.5, 4, 0.5], [3, 4, 0],
  [0, 0.5, 3, 3.5], [0, 1, 3, 3], [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5]];

function cargarImagen(m: MapaML, id: string, url: string, px = 48) {
  const img = new Image(px, px);
  img.onload = () => { if (!m.hasImage(id)) m.addImage(id, img, { pixelRatio: 2 }); };
  img.src = url;
}

function cargarIconos(m: MapaML) {
  for (const tipo of TIPOS) cargarImagen(m, `ico-${tipo}`, iconoDataUrl(tipo));
  for (const [cat, archivo] of Object.entries(POIS)) {
    fetch(`/assets/poi/${archivo}.svg`).then((r) => r.text()).then((svg) => {
      const coloreado = svg.replace(/currentColor/g, "#07182A").replace("<svg ", '<svg width="48" height="48" ');
      cargarImagen(m, `poi-${cat}`, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(coloreado)}`);
    }).catch(() => undefined);
  }
}

interface Props {
  eventos: EventoVial[];
  corredores: GeoJSON.FeatureCollection | null;
  estadoRutas: EstadoRuta[];
  rutaSeleccionada: string | null;
  seleccionado: string | null;
  vista3d: boolean;
  vista: Vista;
  onSeleccionar: (id: string) => void;
  onFlota: (vehiculos: number) => void;
}

const ESTILO: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    base: { type: "raster", tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], tileSize: 256,
      attribution: "© colaboradores de OpenStreetMap", maxzoom: 19 },
    // Relieve real sin claves: modelo de elevación abierto (Terrarium, AWS Open Data / Mapzen).
    relieve: { type: "raster-dem", tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
      tileSize: 256, encoding: "terrarium", maxzoom: 14, attribution: "Elevación: Mapzen / AWS Open Data" },
  },
  layers: [
    // Mapa claro: OSM levemente desaturado para que rutas e incidentes resalten.
    { id: "base", type: "raster", source: "base", paint: { "raster-saturation": -0.45, "raster-contrast": -0.05, "raster-brightness-min": 0.08 } },
    { id: "sombras", type: "hillshade", source: "relieve",
      paint: { "hillshade-shadow-color": "#5b6b7a", "hillshade-highlight-color": "#ffffff", "hillshade-accent-color": "#8a9aa8", "hillshade-exaggeration": 0.35 } },
  ],
};

const VACIO: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

/** Cada incidente como columna 3D (cuadrado de ~70 m) cuya altura indica la severidad. */
function columnasGeoJSON(eventos: EventoVial[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: eventos.map((e) => {
      const dy = 0.00032;
      const dx = dy / Math.cos((e.lat * Math.PI) / 180);
      return {
        type: "Feature",
        geometry: { type: "Polygon", coordinates: [[[e.lon - dx, e.lat - dy], [e.lon + dx, e.lat - dy], [e.lon + dx, e.lat + dy], [e.lon - dx, e.lat + dy], [e.lon - dx, e.lat - dy]]] },
        properties: { id: e.id, color: SEVERIDAD_COLOR[e.severidad], altura: ALTURA_M[e.severidad], grave: e.severidad === "alta" || e.severidad === "critica" },
      };
    }),
  };
}

function puntosEventos(eventos: EventoVial[]): GeoJSON.FeatureCollection {
  return { type: "FeatureCollection", features: eventos.map((e) => ({ type: "Feature", geometry: { type: "Point", coordinates: [e.lon, e.lat] },
    properties: { id: e.id, tipo: e.tipo, color: SEVERIDAD_COLOR[e.severidad], grave: e.severidad === "alta" || e.severidad === "critica" } })) };
}

function conEstado(corredores: GeoJSON.FeatureCollection, estados: EstadoRuta[]): GeoJSON.FeatureCollection {
  const porId = new Map(estados.map((e) => [e.id, e.estado]));
  return { ...corredores, features: corredores.features.map((f) => ({ ...f,
    properties: { ...f.properties, estado: porId.get(String(f.properties?.id)) ?? "fluida" } })) };
}

export default function MapaEventos({ eventos, corredores, estadoRutas, rutaSeleccionada, seleccionado, vista3d, vista, onSeleccionar, onFlota }: Props) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaML | null>(null);
  const listo = useRef(false);
  const flota = useRef<Vehiculo[]>([]);
  const factores = useRef<Record<string, number>>({});
  const vistaInicial = useRef(vista);
  const callbacks = useRef({ onSeleccionar, onFlota });
  callbacks.current = { onSeleccionar, onFlota };
  factores.current = Object.fromEntries(estadoRutas.map((e) => [e.id, e.velocidad_relativa]));

  useEffect(() => {
    if (!contenedor.current || mapa.current) return;
    const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const v0 = VISTAS[vistaInicial.current];
    const m = new maplibregl.Map({
      container: contenedor.current, style: ESTILO, center: v0.centro, zoom: reducirMovimiento ? v0.zoom : v0.zoom - 3,
      pitch: reducirMovimiento ? 55 : 0, bearing: 0, attributionControl: { compact: true }, maxPitch: 75,
    });
    m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");

    m.on("load", () => {
      // Sin setTerrain: Puno está a ~3800 m y con elevación 3D la cámara queda bajo el terreno a escala de calle
      // (mapa en blanco). El relieve se muestra con sombreado (hillshade), que no mueve la cámara.
      m.setSky({ "sky-color": "#bcd6ee", "horizon-color": "#e6eef6", "fog-color": "#eef3f8", "sky-horizon-blend": 0.6, "horizon-fog-blend": 0.7, "fog-ground-blend": 0.4 });
      cargarIconos(m);

      m.addSource("corredores", { type: "geojson", data: VACIO });
      m.addLayer({ id: "ruta-resaltada", type: "line", source: "corredores", filter: ["==", ["get", "id"], ""],
        layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#15507A", "line-width": 16, "line-opacity": 0.2, "line-blur": 4 } });
      m.addLayer({ id: "corredores-brillo", type: "line", source: "corredores",
        filter: ["all", ["==", ["geometry-type"], "LineString"], ["!=", ["get", "estado"], "fluida"]],
        paint: { "line-color": COLOR_RUTA, "line-width": 12, "line-opacity": 0.25, "line-blur": 5 } });
      m.addLayer({ id: "corredores", type: "line", source: "corredores", filter: ["==", ["geometry-type"], "LineString"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": COLOR_RUTA, "line-width": ["match", ["get", "category"], "interprovincial", 4.5, 3],
          "line-opacity": 0.9, "line-dasharray": ["match", ["get", "category"], "lacustre", ["literal", [1.5, 1.5]], ["literal", [1, 0]]] } });
      m.addLayer({ id: "corredores-flujo", type: "line", source: "corredores",
        filter: ["all", ["==", ["geometry-type"], "LineString"], ["!=", ["get", "estado"], "interrumpida"], ["!=", ["get", "category"], "lacustre"]],
        layout: { "line-join": "round" },
        paint: { "line-color": "#FFFFFF", "line-width": 1.8, "line-opacity": 0.9, "line-dasharray": FLUJO[0] } });

      m.addSource("pois", { type: "geojson", data: VACIO });
      m.addLayer({ id: "pois-fondo", type: "circle", source: "pois",
        paint: { "circle-radius": 13, "circle-color": "#FFFFFF", "circle-stroke-color": "#C47F0A", "circle-stroke-width": 2 } });
      m.addLayer({ id: "pois-icono", type: "symbol", source: "pois",
        layout: { "icon-image": ["concat", "poi-", ["get", "category"]], "icon-size": 0.62, "icon-allow-overlap": true } });

      m.addSource("flota", { type: "geojson", data: VACIO });
      m.addLayer({ id: "flota", type: "circle", source: "flota",
        paint: { "circle-radius": 3.4, "circle-color": ["case", ["get", "lento"], "#F2B233", "#FFFFFF"], "circle-opacity": 0.95,
          "circle-stroke-color": ["get", "color"], "circle-stroke-width": 2 } });

      m.addSource("columnas", { type: "geojson", data: VACIO });
      m.addLayer({ id: "columnas", type: "fill-extrusion", source: "columnas",
        paint: { "fill-extrusion-color": ["get", "color"], "fill-extrusion-height": ["get", "altura"], "fill-extrusion-opacity": 0.85 } });

      m.addSource("eventos", { type: "geojson", data: VACIO });
      m.addLayer({ id: "eventos-pulso", type: "circle", source: "eventos", filter: ["==", ["get", "grave"], true],
        paint: { "circle-radius": 16, "circle-color": ["get", "color"], "circle-opacity": 0.35, "circle-pitch-alignment": "map" } });
      m.addLayer({ id: "eventos", type: "circle", source: "eventos",
        paint: { "circle-radius": 13, "circle-color": ["get", "color"], "circle-stroke-color": "#FFFFFF", "circle-stroke-width": 2.5 } });
      m.addLayer({ id: "eventos-icono", type: "symbol", source: "eventos",
        layout: { "icon-image": ["concat", "ico-", ["get", "tipo"]], "icon-size": 0.62, "icon-allow-overlap": true, "icon-ignore-placement": true } });

      const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: "popup-poi", offset: 16 });
      m.on("mouseenter", "pois-fondo", (ev) => {
        const f = ev.features?.[0];
        if (!f) return;
        popup.setLngLat((f.geometry as GeoJSON.Point).coordinates as [number, number]).setText(String(f.properties?.name ?? "")).addTo(m);
      });
      m.on("mouseleave", "pois-fondo", () => popup.remove());
      for (const capa of ["eventos-icono", "columnas"]) {
        m.on("click", capa, (ev) => {
          const id = ev.features?.[0]?.properties?.id as string | undefined;
          if (id) callbacks.current.onSeleccionar(id);
        });
        m.on("mouseenter", capa, () => (m.getCanvas().style.cursor = "pointer"));
        m.on("mouseleave", capa, () => (m.getCanvas().style.cursor = ""));
      }
      listo.current = true;
      m.fire("datos-listos");
      if (!reducirMovimiento) m.flyTo({ center: v0.centro, zoom: v0.zoom, pitch: 58, bearing: -20, duration: 3500, essential: true });
    });

    // Bucle (~15 fps): flota con velocidad según el estado de su ruta, flujo de tráfico y latido de columnas graves.
    let raf = 0;
    let ultimo = 0;
    const animar = (t: number) => {
      raf = requestAnimationFrame(animar);
      if (t - ultimo < 66 || !listo.current) return;
      const dt = ultimo ? Math.min((t - ultimo) / 1000, 0.25) : 0;
      ultimo = t;
      (m.getSource("flota") as GeoJSONSource | undefined)?.setData(posicionesFlota(flota.current, dt, factores.current));
      const seg = t / 1000;
      const fase = (seg % 1.6) / 1.6;
      m.setPaintProperty("eventos-pulso", "circle-radius", 14 + fase * 22);
      m.setPaintProperty("eventos-pulso", "circle-opacity", 0.45 * (1 - fase));
      m.setPaintProperty("corredores-flujo", "line-dasharray", FLUJO[Math.floor(seg * 10) % FLUJO.length]);
      const latido = 1 + 0.18 * Math.sin(seg * 4);
      m.setPaintProperty("columnas", "fill-extrusion-height", ["*", ["get", "altura"], ["case", ["get", "grave"], latido, 1]]);
    };
    if (!reducirMovimiento) raf = requestAnimationFrame(animar);

    mapa.current = m;
    if (process.env.NODE_ENV !== "production") (window as unknown as { __mapa?: MapaML }).__mapa = m; // depuración local
    return () => { cancelAnimationFrame(raf); m.remove(); mapa.current = null; listo.current = false; };
  }, []);

  // Datos: setData() sin recrear capas.
  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    const aplicar = () => {
      (m.getSource("eventos") as GeoJSONSource | undefined)?.setData(puntosEventos(eventos));
      (m.getSource("columnas") as GeoJSONSource | undefined)?.setData(columnasGeoJSON(eventos));
      if (!corredores) return;
      (m.getSource("corredores") as GeoJSONSource | undefined)?.setData(conEstado(corredores, estadoRutas));
      (m.getSource("pois") as GeoJSONSource | undefined)?.setData({ type: "FeatureCollection",
        features: corredores.features.filter((f) => f.geometry.type === "Point" && String(f.properties?.category) in POIS) });
      if (flota.current.length === 0) {
        flota.current = crearFlota(corredores);
        callbacks.current.onFlota(flota.current.length);
      }
    };
    if (listo.current) aplicar(); else m.once("datos-listos", aplicar);
  }, [eventos, corredores, estadoRutas]);

  useEffect(() => {
    const m = mapa.current;
    if (m && listo.current) m.easeTo({ pitch: vista3d ? 58 : 0, bearing: vista3d ? -20 : 0, duration: 900 });
  }, [vista3d]);

  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo.current) return;
    const v = VISTAS[vista];
    m.flyTo({ center: v.centro, zoom: v.zoom, speed: 1.4, essential: true });
  }, [vista]);

  // Ruta elegida en el panel: resaltado y encuadre de todo su recorrido.
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo.current) return;
    m.setFilter("ruta-resaltada", ["==", ["get", "id"], rutaSeleccionada ?? ""]);
    const f = corredores?.features.find((x) => x.properties?.id === rutaSeleccionada);
    if (f?.geometry.type !== "LineString") return;
    const b = new maplibregl.LngLatBounds();
    for (const c of f.geometry.coordinates) b.extend(c as [number, number]);
    m.fitBounds(b, { padding: 80, pitch: vista3d ? 50 : 0, duration: 1200 });
  }, [rutaSeleccionada, corredores, vista3d]);

  useEffect(() => {
    const e = eventos.find((x) => x.id === seleccionado);
    if (e && mapa.current) mapa.current.flyTo({ center: [e.lon, e.lat], zoom: Math.max(14, mapa.current.getZoom()), speed: 1.2, essential: true });
  }, [seleccionado, eventos]);

  return <div ref={contenedor} className="mapa" role="region" aria-label={`Mapa 3D de eventos viales: ${VISTAS[vista].etiqueta}`} />;
}
