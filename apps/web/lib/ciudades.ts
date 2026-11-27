import type { EventoVial, Resumen } from "@/lib/api";

export type Vista = "puno" | "juliaca" | "corredor";

interface Encuadre {
  etiqueta: string;
  centro: [number, number];
  zoom: number;
  /** [oeste, sur, este, norte]; null = toda la región. */
  bbox: [number, number, number, number] | null;
}

export const VISTAS: Record<Vista, Encuadre> = {
  puno: { etiqueta: "Puno", centro: [-70.027, -15.835], zoom: 13.4, bbox: [-70.075, -15.880, -69.985, -15.790] },
  juliaca: { etiqueta: "Juliaca", centro: [-70.134, -15.497], zoom: 13.4, bbox: [-70.180, -15.540, -70.090, -15.455] },
  corredor: { etiqueta: "Corredor PE-3S", centro: [-70.08, -15.66], zoom: 9.4, bbox: null },
};

export function enVista(e: Pick<EventoVial, "lat" | "lon">, v: Vista): boolean {
  const b = VISTAS[v].bbox;
  return !b || (e.lon >= b[0] && e.lon <= b[2] && e.lat >= b[1] && e.lat <= b[3]);
}

/** Resumen calculado en el cliente para la vista activa (misma forma que GET /resumen). */
export function resumenDe(eventos: EventoVial[]): Resumen {
  const por_severidad: Record<string, number> = {};
  const por_tipo: Record<string, number> = {};
  for (const e of eventos) {
    por_severidad[e.severidad] = (por_severidad[e.severidad] ?? 0) + 1;
    por_tipo[e.tipo] = (por_tipo[e.tipo] ?? 0) + 1;
  }
  return { activos: eventos.length, por_severidad, por_tipo, ultimo_evento_en: eventos[0]?.creado_en ?? null };
}
