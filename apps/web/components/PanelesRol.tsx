"use client";

import IconoIncidente from "@/components/IconoIncidente";
import type { EventoVial } from "@/lib/api";
import { ROLES, veredictoAeropuerto, type Rol } from "@/lib/roles";

export function SelectorRol({ rol, onCambiar }: { rol: Rol; onCambiar: (rol: Rol) => void }) {
  const actual = ROLES.find((r) => r.id === rol)!;
  return (
    <nav className="roles" aria-label="Vista por tipo de usuario">
      <div className="roles-botones" role="tablist">
        {ROLES.map((r) => (
          <button key={r.id} role="tab" aria-selected={r.id === rol} onClick={() => onCambiar(r.id)}>{r.nombre}</button>
        ))}
      </div>
      <p className="roles-pregunta">{actual.pregunta}</p>
    </nav>
  );
}

export function VeredictoAeropuerto({ eventos }: { eventos: EventoVial[] }) {
  const v = veredictoAeropuerto(eventos);
  return (
    <section className={`bloque veredicto veredicto-${v.nivel}`} aria-live="polite">
      <h2>{v.es}</h2>
      <p className="veredicto-en" lang="en">{v.en}</p>
      <p>{v.detalle}</p>
      <p className="veredicto-ruta">Puno → Paucarcolla → Caracoto → Juliaca → Aeropuerto Inca Manco Cápac · 44 km</p>
    </section>
  );
}

export function AlertasConductor({ graves, reproduciendo, onEscucharTodas }: {
  graves: EventoVial[]; reproduciendo: string | null; onEscucharTodas: (eventos: EventoVial[]) => void;
}) {
  const escucharTodas = () => onEscucharTodas(graves);
  return (
    <section className="bloque conductor">
      <h2>{graves.length === 0 ? "Sin alertas graves en la región" : `${graves.length} ${graves.length === 1 ? "alerta grave" : "alertas graves"} en la región`}</h2>
      <button className="primario grande" onClick={escucharTodas} disabled={graves.length === 0 || reproduciendo !== null}>
        <IconoIncidente tipo="voz" size={22} /> {reproduciendo ? "Reproduciendo…" : "Escuchar alertas graves"}
      </button>
      <p className="ayuda">Pensado para usar sin mirar la pantalla: toca una vez y escucha.</p>
    </section>
  );
}
