"use client";

import IconoIncidente from "@/components/IconoIncidente";
import { SEVERIDAD_COLOR, TIPO_ETIQUETA, type EventoVial } from "@/lib/api";

const FUENTE: Record<EventoVial["fuente"], string> = { ciudadano: "Ciudadano", operador: "Operador", camara: "Cámara", clima: "Clima" };

function hace(iso: string): string {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  return `hace ${Math.round(min / 60)} h`;
}

interface Props {
  eventos: EventoVial[];
  conectado: boolean;
  seleccionado: string | null;
  reproduciendo: string | null;
  onSeleccionar: (id: string) => void;
  onEscuchar: (evento: EventoVial) => void;
  onResolver?: (id: string) => void;
  titulo?: string;
  vacio?: string;
}

export default function ListaEventos({ eventos, conectado, seleccionado, reproduciendo, onSeleccionar, onEscuchar, onResolver, titulo = "Eventos activos", vacio = "No hay eventos activos. Publica un reporte para empezar." }: Props) {
  return (
    <section className="bloque lista" aria-labelledby="titulo-lista">
      <h2 id="titulo-lista">{titulo} <span className="contador">{eventos.length}</span></h2>
      {eventos.length === 0 && (
        <p className="vacio">{conectado ? vacio : "La API no responde. Iníciala en el puerto 8001."}</p>
      )}
      <ul>
        {eventos.map((e) => (
          <li key={e.id} className={seleccionado === e.id ? "seleccionado" : undefined} style={{ "--sev": SEVERIDAD_COLOR[e.severidad] } as React.CSSProperties}>
            <button className="evento" onClick={() => onSeleccionar(e.id)} aria-pressed={seleccionado === e.id}>
              <span className="evento-icono"><IconoIncidente tipo={e.tipo} size={22} /></span>
              <span className="evento-cuerpo">
                <span className="evento-titulo">{TIPO_ETIQUETA[e.tipo]} en {e.lugar}</span>
                <span className="evento-desc">{e.descripcion}</span>
                <span className="evento-meta">
                  <span className="sev">Severidad {e.severidad}</span>
                  <span>{FUENTE[e.fuente]}</span>
                  <span>{Math.round(e.confianza * 100)}% de confianza</span>
                  <span>{hace(e.creado_en)}</span>
                  {e.origen === "demostracion" && <span className="demo">Demo</span>}
                </span>
              </span>
            </button>
            <div className="acciones">
              <button onClick={() => onEscuchar(e)} disabled={reproduciendo === e.id} aria-label={`Escuchar alerta: ${TIPO_ETIQUETA[e.tipo]} en ${e.lugar}`}>
                <IconoIncidente tipo="voz" size={18} />{reproduciendo === e.id ? "Reproduciendo" : "Escuchar alerta"}
              </button>
              {onResolver && <button className="secundario" onClick={() => onResolver(e.id)}>Marcar resuelto</button>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
