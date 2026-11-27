"use client";

import { useState } from "react";
import { api, ESTADO_RUTA_COLOR, ESTADO_RUTA_ETIQUETA, type Lugar, type SimulacionCierre } from "@/lib/api";

interface Props { lugares: Lugar[]; onVerRuta: (id: string) => void; onProgramado: (eventoId: string) => void }

/** Municipalidad: antes de mandar un tramo a mantenimiento, ver qué rutas se cortan y por dónde desviar. */
export default function PlanificarCierre({ lugares, onVerRuta, onProgramado }: Props) {
  const [lugarId, setLugarId] = useState("");
  const [sim, setSim] = useState<SimulacionCierre | null>(null);
  const [estado, setEstado] = useState<"" | "simulando" | "programando" | "programado">("");
  const [error, setError] = useState("");

  const simular = async () => {
    setEstado("simulando"); setError("");
    try { setSim(await api.simularCierre(lugarId)); setEstado(""); } catch (e) { setError((e as Error).message); setEstado(""); }
  };
  const programar = async () => {
    if (!sim) return;
    setEstado("programando");
    try {
      const ev = await api.reportar(`Cierre por mantenimiento programado en ${sim.lugar.nombre}`, sim.lugar.id);
      setEstado("programado"); onProgramado(ev.id);
    } catch (e) { setError((e as Error).message); setEstado(""); }
  };

  return (
    <section className="bloque" aria-labelledby="titulo-plan">
      <h2 id="titulo-plan">Planificar mantenimiento</h2>
      <label className="campo">Tramo a cerrar
        <select value={lugarId} onChange={(e) => { setLugarId(e.target.value); setSim(null); setEstado(""); }}>
          <option value="">Elige un tramo</option>
          {lugares.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
        </select>
      </label>
      <button className="primario" disabled={!lugarId || estado === "simulando"} onClick={simular}>
        {estado === "simulando" ? "Simulando…" : "Simular cierre"}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
      {sim && (
        <div className="plan" aria-live="polite">
          <h3>Rutas que se cortan ({sim.afectadas.length})</h3>
          {sim.afectadas.length === 0 ? <p className="vacio">Ninguna ruta pasa por este tramo: se puede cerrar sin desvíos.</p> : (
            <ul className="rutas">{sim.afectadas.map((r) => (
              <li key={r.id}><button className="ruta" onClick={() => onVerRuta(r.id)}>
                <span className="ruta-codigo">{r.codigo}</span>
                <span className="ruta-nombre">{ESTADO_RUTA_ETIQUETA[r.antes]} → {ESTADO_RUTA_ETIQUETA[r.despues]}</span>
                <span className="ruta-estado" style={{ background: ESTADO_RUTA_COLOR[r.despues] }}>{ESTADO_RUTA_ETIQUETA[r.despues]}</span>
              </button></li>))}
            </ul>)}
          <h3>Desvíos sugeridos ({sim.alternas.length})</h3>
          {sim.alternas.length === 0 ? <p className="vacio">No hay rutas libres a menos de 1,5 km: coordina un desvío temporal.</p> : (
            <ul className="rutas">{sim.alternas.map((r) => (
              <li key={r.id}><button className="ruta" onClick={() => onVerRuta(r.id)}>
                <span className="ruta-codigo">{r.codigo}</span>
                <span className="ruta-nombre">a {r.distancia_m} m del cierre</span>
                <span className="ruta-estado" style={{ background: ESTADO_RUTA_COLOR[r.estado] }}>{ESTADO_RUTA_ETIQUETA[r.estado]}</span>
              </button></li>))}
            </ul>)}
          <p className="nota">Recomendación: programar en horario de menor demanda (validar con aforos de la municipalidad).</p>
          <button className="primario" disabled={estado === "programando" || estado === "programado"} onClick={programar}>
            {estado === "programado" ? "Cierre programado" : estado === "programando" ? "Programando…" : "Programar cierre"}
          </button>
        </div>
      )}
    </section>
  );
}
