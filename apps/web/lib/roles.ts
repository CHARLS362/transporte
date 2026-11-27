import type { EventoVial } from "@/lib/api";

export type Rol = "municipal" | "pasajero" | "conductor" | "turista";

export const ROLES: { id: Rol; nombre: string; pregunta: string }[] = [
  { id: "municipal", nombre: "Municipalidad", pregunta: "¿Qué está pasando y qué atiendo primero?" },
  { id: "pasajero", nombre: "Pasajero", pregunta: "¿Hay problemas en mi camino?" },
  { id: "conductor", nombre: "Conductor", pregunta: "¿Qué debo saber antes de salir?" },
  { id: "turista", nombre: "Turista", pregunta: "¿Llego a tiempo al aeropuerto?" },
];

export const CORREDOR_AEROPUERTO = "corredor-pe3s";

export const esGrave = (e: EventoVial) => e.severidad === "alta" || e.severidad === "critica";

export type Veredicto = { nivel: "libre" | "demoras" | "riesgo"; es: string; en: string; detalle: string };

/** Veredicto simple de la ruta Puno–Juliaca–Aeropuerto a partir de los eventos activos en el corredor. */
export function veredictoAeropuerto(eventos: EventoVial[]): Veredicto {
  const enRuta = eventos.filter((e) => e.corredor_id === CORREDOR_AEROPUERTO);
  const graves = enRuta.filter(esGrave);
  if (graves.some((e) => e.tipo === "bloqueo" || e.severidad === "critica")) {
    return { nivel: "riesgo", es: "Ruta al aeropuerto con riesgo", en: "Airport route at risk",
      detalle: "Hay un bloqueo o incidente grave en la vía. Sal con al menos 90 minutos de anticipación o confirma con tu aerolínea." };
  }
  if (enRuta.length > 0) {
    return { nivel: "demoras", es: "Ruta al aeropuerto con demoras", en: "Airport route with delays",
      detalle: `${enRuta.length} ${enRuta.length === 1 ? "incidente" : "incidentes"} en la ruta. Considera salir 30 minutos antes.` };
  }
  return { nivel: "libre", es: "Ruta al aeropuerto despejada", en: "Airport route clear", detalle: "No hay incidentes reportados en la ruta." };
}
