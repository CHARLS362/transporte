"use client";

import maplibregl, { type GeoJSONSource, type Map as MapaML } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import { SEVERIDAD_COLOR, type EventoVial } from "@/lib/api";
import { crearFlota, posicionesFlota, type Vehiculo } from "@/lib/flota";

interface Props {
  eventos: EventoVial[];
  corredores: GeoJSON.FeatureCollection | null;
  seleccionado: string | null;
  vista3d: boolean;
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
      properties: { id: e.id, color: SEVERIDAD_COLOR[e.severidad], grave: e.severidad === "alta" || e.severidad === "critica" },
    })),
  };
}

export default function MapaEventos({ eventos, corredores, seleccionado, vista3d, onSeleccionar, onFlota }: Props) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaML | null>(null);
  const listo = useRef(false);
  const flota = useRef<Vehiculo[]>([]);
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
      m.addSource("corredores", { type: "geojson", data: VACIO });
      m.addLayer({ id: "corredores-brillo", type: "line", source: "corredores", filter: ["==", ["geometry-type"], "LineString"],
        paint: { "line-color": ["coalesce", ["get", "color"], "#5aa9ff"], "line-width": 10, "line-opacity": 0.18, "line-blur": 4 } });
      m.addLayer({ id: "corredores", type: "line", source: "corredores", filter: ["==", ["geometry-type"], "LineString"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": ["coalesce", ["get", "color"], "#5aa9ff"], "line-width": 3 } });

      m.addSource("flota", { type: "geojson", data: VACIO });
      m.addLayer({ id: "flota", type: "circle", source: "flota",
        paint: { "circle-radius": 4, "circle-color": ["get", "color"], "circle-stroke-color": "#eef4fa", "circle-stroke-width": 1.5 } });

      m.addSource("eventos", { type: "geojson", data: VACIO });
      m.addLayer({ id: "eventos-pulso", type: "circle", source: "eventos", filter: ["==", ["get", "grave"], true],
        paint: { "circle-radius": 14, "circle-color": ["get", "color"], "circle-opacity": 0.35 } });
      m.addLayer({ id: "eventos", type: "circle", source: "eventos",
        paint: { "circle-radius": 9, "circle-color": ["get", "color"], "circle-stroke-color": "#ffffff", "circle-stroke-width": 3 } });

      m.on("click", "eventos", (ev) => {
        const id = ev.features?.[0]?.properties?.id as string | undefined;
        if (id) callbacks.current.onSeleccionar(id);
      });
      m.on("mouseenter", "eventos", () => (m.getCanvas().style.cursor = "pointer"));
      m.on("mouseleave", "eventos", () => (m.getCanvas().style.cursor = ""));
      listo.current = true;
      m.fire("datos-listos");
      if (!reducirMovimiento) m.flyTo({ center: CENTRO, zoom: 9.4, pitch: 52, bearing: -18, duration: 3500, essential: true });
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
      m.setPaintProperty("eventos-pulso", "circle-radius", 10 + fase * 22);
      m.setPaintProperty("eventos-pulso", "circle-opacity", 0.45 * (1 - fase));
    };
    if (!reducirMovimiento) raf = requestAnimationFrame(animar);

    mapa.current = m;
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

  useEffect(() => {
    const e = eventos.find((x) => x.id === seleccionado);
    if (e && mapa.current) mapa.current.flyTo({ center: [e.lon, e.lat], zoom: 12.5, speed: 1.2, essential: true });
  }, [seleccionado, eventos]);

  return <div ref={contenedor} className="mapa" role="region" aria-label="Mapa 3D de eventos viales y flota de la Región Puno" />;
}
