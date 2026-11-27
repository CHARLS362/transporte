// Flota SIMULADA para la demo: vehículos que recorren los corredores reales de corredores_puno.geojson.
// En producción se reemplaza por posiciones GPS reales (mismo formato GeoJSON).

export interface Vehiculo {
  ruta: [number, number][];
  longitudes: number[]; // distancia acumulada por vértice
  total: number;
  velocidad: number; // fracción de la ruta por segundo
  ida: boolean;
  color: string;
  rutaId: string;
  fase: number; // 0..2 (ida y vuelta)
}

const POR_CATEGORIA: Record<string, number> = { urbano: 4, interprovincial: 3, turistico: 1, lacustre: 2 };

function acumulado(ruta: [number, number][]): number[] {
  const acc = [0];
  for (let i = 1; i < ruta.length; i++) {
    const [x1, y1] = ruta[i - 1];
    const [x2, y2] = ruta[i];
    acc.push(acc[i - 1] + Math.hypot(x2 - x1, y2 - y1));
  }
  return acc;
}

export function crearFlota(corredores: GeoJSON.FeatureCollection): Vehiculo[] {
  const flota: Vehiculo[] = [];
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
  for (const f of corredores.features) {
    if (f.geometry.type !== "LineString") continue;
    const ruta = f.geometry.coordinates as [number, number][];
    const longitudes = acumulado(ruta);
    const total = longitudes[longitudes.length - 1];
    if (total === 0) continue;
    const n = POR_CATEGORIA[(f.properties?.category as string) ?? ""] ?? 2;
    for (let i = 0; i < n; i++) {
      flota.push({
        ruta, longitudes, total, ida: i % 2 === 0, fase: azar() * 2,
        rutaId: String(f.properties?.id ?? ""),
        velocidad: (0.012 + azar() * 0.012) * (0.25 / Math.max(total, 0.05)),
        color: (f.properties?.color as string) ?? "#5aa9ff",
      });
    }
  }
  return flota;
}

function puntoEn(v: Vehiculo, fraccion: number): [number, number] {
  const objetivo = fraccion * v.total;
  // Búsqueda binaria: las rutas ajustadas a las vías tienen cientos de vértices.
  let lo = 1;
  let hi = v.longitudes.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (v.longitudes[mid] < objetivo) lo = mid + 1; else hi = mid;
  }
  const i = lo;
  const tramo = v.longitudes[i] - v.longitudes[i - 1] || 1;
  const t = (objetivo - v.longitudes[i - 1]) / tramo;
  const [x1, y1] = v.ruta[i - 1];
  const [x2, y2] = v.ruta[i];
  return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
}

/** Avanza la flota dt segundos. `factor` (0..1) por ruta: el tráfico se frena donde hay incidentes. */
export function posicionesFlota(flota: Vehiculo[], dt: number, factor: Record<string, number> = {}): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: flota.map((v) => {
      v.fase = (v.fase + dt * v.velocidad * (factor[v.rutaId] ?? 1)) % 2; // ida y vuelta
      const f = v.fase <= 1 ? v.fase : 2 - v.fase;
      return { type: "Feature", geometry: { type: "Point", coordinates: puntoEn(v, v.ida ? f : 1 - f) }, properties: { color: v.color, lento: (factor[v.rutaId] ?? 1) < 0.5 } };
    }),
  };
}
