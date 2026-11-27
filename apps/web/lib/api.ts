// Tipos y cliente HTTP generados a mano desde packages/contracts/evento_vial.schema.json (v1.0).

export type TipoEvento = "bloqueo" | "accidente" | "granizo" | "neblina" | "helada" | "obra" | "congestion" | "otro";
export type Severidad = "baja" | "media" | "alta" | "critica";

export interface EventoVial {
  id: string;
  tipo: TipoEvento;
  severidad: Severidad;
  descripcion: string;
  lugar: string;
  lat: number;
  lon: number;
  corredor_id: string | null;
  fuente: "ciudadano" | "operador" | "camara" | "clima";
  confianza: number;
  estado: "activo" | "resuelto";
  origen: "demostracion" | "real";
  creado_en: string;
}

export interface Lugar { id: string; nombre: string; lat: number; lon: number; corredor_id: string | null }
export interface Resumen { activos: number; por_severidad: Record<string, number>; por_tipo: Record<string, number>; ultimo_evento_en: string | null }
export type EstadoRutaNivel = "fluida" | "lenta" | "interrumpida";
export interface EstadoRuta { id: string; codigo: string; nombre: string; categoria: string; estado: EstadoRutaNivel; eventos: string[]; velocidad_relativa: number }
export interface SimulacionCierre { lugar: { id: string; nombre: string }; afectadas: { id: string; codigo: string; nombre: string; antes: EstadoRutaNivel; despues: EstadoRutaNivel }[]; alternas: { id: string; codigo: string; nombre: string; estado: EstadoRutaNivel; distancia_m: number }[] }
export interface Problema { title: string; detail: string; status: number; errores?: { campo: string; mensaje: string }[] }

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function pedir<T>(ruta: string, init?: RequestInit): Promise<T> {
  const resp = await fetch(`${API_URL}${ruta}`, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  if (!resp.ok) {
    const problema = (await resp.json().catch(() => null)) as Problema | null;
    throw new Error(problema?.errores?.[0]?.mensaje ?? problema?.detail ?? `Error ${resp.status}`);
  }
  return resp.json() as Promise<T>;
}

export const api = {
  eventos: () => pedir<EventoVial[]>("/api/v1/eventos?estado=activo"),
  resumen: () => pedir<Resumen>("/api/v1/resumen"),
  lugares: () => pedir<Lugar[]>("/api/v1/lugares"),
  corredores: () => pedir<GeoJSON.FeatureCollection>("/api/v1/corredores"),
  simularCierre: (lugarId: string) => pedir<SimulacionCierre>(`/api/v1/planificacion/cierre?lugar_id=${encodeURIComponent(lugarId)}`),
  estadoRutas: () => pedir<EstadoRuta[]>("/api/v1/rutas/estado"),
  reportar: (texto: string, lugar_id: string | null) =>
    pedir<EventoVial>("/api/v1/reportes", { method: "POST", body: JSON.stringify({ texto, lugar_id }) }),
  resolver: (id: string) => pedir<EventoVial>(`/api/v1/eventos/${encodeURIComponent(id)}/resolver`, { method: "POST" }),
  alertaTexto: (id: string) => pedir<{ texto: string }>(`/api/v1/eventos/${encodeURIComponent(id)}/alerta`),
  alertaAudioUrl: (id: string) => `${API_URL}/api/v1/eventos/${encodeURIComponent(id)}/alerta.mp3`,
};

export const SEVERIDAD_COLOR: Record<Severidad, string> = {
  baja: "#0F8B7E",
  media: "#C99A06",
  alta: "#E8590C",
  critica: "#E02424",
};

export const ESTADO_RUTA_COLOR: Record<EstadoRutaNivel, string> = { fluida: "#2FB37A", lenta: "#F2B233", interrumpida: "#E02424" };
export const ESTADO_RUTA_ETIQUETA: Record<EstadoRutaNivel, string> = { fluida: "Fluida", lenta: "Lenta", interrumpida: "Interrumpida" };

export const TIPO_ETIQUETA: Record<TipoEvento, string> = {
  bloqueo: "Bloqueo",
  accidente: "Accidente",
  granizo: "Granizo",
  neblina: "Neblina",
  helada: "Helada",
  obra: "Obra",
  congestion: "Congestión",
  otro: "Otro",
};
