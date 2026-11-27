"use client";

import maplibregl, { type GeoJSONSource, type Map as MapaML } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import { SEVERIDAD_COLOR, type EventoVial } from "@/lib/api";
import { crearFlota, posicionesFlota, type Vehiculo } from "@/lib/flota";
import { iconoDataUrl } from "@/lib/iconos";
import type { TipoEvento } from "@/lib/api";
import { VISTAS, type Vista } from "@/lib/ciudades";

const TIPOS: TipoEvento[] = ["bloqueo", "accidente", "granizo", "neblina", "helada", "obra", "congestion", "otro"];

/** Corredores por categoría: el eje interprovincial manda; el resto acompaña en tonos fríos. */
const COLOR_CORREDOR: maplibregl.ExpressionSpecification = ["match", ["get", "category"],
  "interprovincial", "#E0A43A", "urbano", "#7FA6CC", "lacustre", "#38BDF8", "turistico", "#A3B4C8", "#7FA6CC"];

function cargarIconos(m: MapaML) {
  for (const tipo of TIPOS) {
    const img = new Image(48, 48);
    img.onload = () => { if (!m.hasImage(`ico-${tipo}`)) m.addImage(`ico-${tipo}`, img, { pixelRatio: 2 }); };
    img.src = iconoDataUrl(tipo);
  }
}

interface Props {
  eventos: EventoVial[];
  corredores: GeoJSON.FeatureCollection | null;
  seleccionado: string | null;
  vista3d: boolean;
  vista: Vista;
  onSeleccionar: (id: string) => void;
  onFlota: (vehiculos: number) => void;
}

const ESTILO: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    base: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© colaboradores de OpenStreetMap",
      maxzoom: 19,
    },
  },
  layers: [{ id: "base", type: "raster", source: "base", // Modo noche sin claves: OSM invertido (brillo min>max) + rotación de tono para mantener el agua azul.
    paint: { "raster-brightness-min": 0.78, "raster-brightness-max": 0.06, "raster-hue-rotate": 180, "raster-saturation": -0.55, "raster-contrast": 0.15 } }],
};

const CENTRO: [number, number] = [-70.08, -15.66];
const VACIO: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

function eventosGeoJSON(eventos: EventoVial[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: eventos.map((e) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [e.lon, e.lat] },
      properties: { id: e.id, tipo: e.tipo, color: SEVERIDAD_COLOR[e.severidad], grave: e.severidad === "alta" || e.severidad === "critica" },
    })),
  };
}

export default function MapaEventos({ eventos, corredores, seleccionado, vista3d, vista, onSeleccionar, onFlota }: Props) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaML | null>(null);
  const listo = useRef(false);
  const flota = useRef<Vehiculo[]>([]);
  const vistaInicial = useRef(vista);
  const callbacks = useRef({ onSeleccionar, onFlota });
  callbacks.current = { onSeleccionar, onFlota };

  // Creación única del mapa + vuelo de cámara inicial (único momento animado orquestado).
  useEffect(() => {
    if (!contenedor.current || mapa.current) return;
    const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const m = new maplibregl.Map({
      container: contenedor.current, style: ESTILO, center: CENTRO, zoom: reducirMovimiento ? 9.3 : 7,
      pitch: reducirMovimiento ? 45 : 0, bearing: 0, attributionControl: { compact: true }, maxPitch: 70,
    });
    m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");

    m.on("load", () => {
      cargarIconos(m);
      m.addSource("corredores", { type: "geojson", data: VACIO });
      m.addLayer({ id: "corredores-brillo", type: "line", source: "corredores",
        filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "category"], "interprovincial"]],
        paint: { "line-color": "#E0A43A", "line-width": 14, "line-opacity": 0.16, "line-blur": 6 } });
      m.addLayer({ id: "corredores", type: "line", source: "corredores", filter: ["==", ["geometry-type"], "LineString"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": COLOR_CORREDOR,
          "line-width": ["match", ["get", "category"], "interprovincial", 4, 2.2],
          "line-opacity": ["match", ["get", "category"], "interprovincial", 1, 0.75],
          "line-dasharray": ["match", ["get", "category"], "lacustre", ["literal", [1.5, 1.5]], "turistico", ["literal", [3, 2]], ["literal", [1, 0]]],
        } });

      m.addSource("flota", { type: "geojson", data: VACIO });
      m.addLayer({ id: "flota", type: "circle", source: "flota",
        paint: { "circle-radius": 3.2, "circle-color": "#F4F8FC", "circle-opacity": 0.95,
          "circle-stroke-color": ["get", "color"], "circle-stroke-width": 2 } });

      m.addSource("eventos", { type: "geojson", data: VACIO });
      m.addLayer({ id: "eventos-pulso", type: "circle", source: "eventos", filter: ["==", ["get", "grave"], true],
        paint: { "circle-radius": 16, "circle-color": ["get", "color"], "circle-opacity": 0.35 } });
      m.addLayer({ id: "eventos", type: "circle", source: "eventos",
        paint: { "circle-radius": 13, "circle-color": ["get", "color"], "circle-stroke-color": "#07182A", "circle-stroke-width": 2.5 } });
      m.addLayer({ id: "eventos-icono", type: "symbol", source: "eventos",
        layout: { "icon-image": ["concat", "ico-", ["get", "tipo"]], "icon-size": 0.62, "icon-allow-overlap": true, "icon-ignore-placement": true } });

      m.on("click", "eventos-icono", (ev) => {
        const id = ev.features?.[0]?.properties?.id as string | undefined;
        if (id) callbacks.current.onSeleccionar(id);
      });
      m.on("mouseenter", "eventos", () => (m.getCanvas().style.cursor = "pointer"));
      m.on("mouseleave", "eventos", () => (m.getCanvas().style.cursor = ""));
      listo.current = true;
      m.fire("datos-listos");
      const v = VISTAS[vistaInicial.current];
      if (!reducirMovimiento) m.flyTo({ center: v.centro, zoom: v.zoom, pitch: 52, bearing: -18, duration: 3500, essential: true });
      else m.jumpTo({ center: v.centro, zoom: v.zoom });
    });

    // Bucle de animación (~15 fps): flota simulada y pulso de eventos graves.
    let raf = 0;
    let ultimo = 0;
    const inicio = performance.now();
    const animar = (t: number) => {
      raf = requestAnimationFrame(animar);
      if (t - ultimo < 66 || !listo.current) return;
      ultimo = t;
      const seg = (t - inicio) / 1000;
      (m.getSource("flota") as GeoJSONSource | undefined)?.setData(posicionesFlota(flota.current, seg));
      const fase = (seg % 1.6) / 1.6;
      m.setPaintProperty("eventos-pulso", "circle-radius", 14 + fase * 22);
      m.setPaintProperty("eventos-pulso", "circle-opacity", 0.45 * (1 - fase));
    };
    if (!reducirMovimiento) raf = requestAnimationFrame(animar);

    mapa.current = m;
    if (process.env.NODE_ENV !== "production") (window as unknown as { __mapa?: MapaML }).__mapa = m; // depuración local
    return () => { cancelAnimationFrame(raf); m.remove(); mapa.current = null; listo.current = false; };
  }, []);

  // Datos: setData() sin recrear capas (skill maplibre-command-ui).
  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    const aplicar = () => {
      (m.getSource("eventos") as GeoJSONSource | undefined)?.setData(eventosGeoJSON(eventos));
      if (corredores) {
        (m.getSource("corredores") as GeoJSONSource | undefined)?.setData(corredores);
        if (flota.current.length === 0) {
          flota.current = crearFlota(corredores);
          (m.getSource("flota") as GeoJSONSource | undefined)?.setData(posicionesFlota(flota.current, 0));
          callbacks.current.onFlota(flota.current.length);
        }
      }
    };
    if (listo.current) aplicar(); else m.once("datos-listos", aplicar);
  }, [eventos, corredores]);

  useEffect(() => {
    const m = mapa.current;
    if (m && listo.current) m.easeTo({ pitch: vista3d ? 52 : 0, bearing: vista3d ? -18 : 0, duration: 900 });
  }, [vista3d]);

  // Cambio de ciudad: vuelo de cámara a escala de calle (o regional para el corredor).
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo.current) return;
    const v = VISTAS[vista];
    m.flyTo({ center: v.centro, zoom: v.zoom, speed: 1.4, essential: true });
  }, [vista]);

  useEffect(() => {
    const e = eventos.find((x) => x.id === seleccionado);
    if (e && mapa.current) mapa.current.flyTo({ center: [e.lon, e.lat], zoom: Math.max(14, mapa.current.getZoom()), speed: 1.2, essential: true });
  }, [seleccionado, eventos]);

  return <div ref={contenedor} className="mapa" role="region" aria-label={`Mapa 3D de eventos viales: ${VISTAS[vista].etiqueta}`} />;
}
