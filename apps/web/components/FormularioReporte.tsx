"use client";

import { useState } from "react";
import { api, TIPO_ETIQUETA, type EventoVial, type Lugar } from "@/lib/api";

const EJEMPLOS = [
  { corto: "Bloqueo en el puente", texto: "Bloqueo total en el puente Maravillas de Juliaca, no pasan los carros" },
  { corto: "Granizada en Caracoto", texto: "Granizada fuerte en Caracoto, la pista está resbalosa" },
  { corto: "Neblina en Paucarcolla", texto: "Neblina densa en Paucarcolla, casi no hay visibilidad" },
];

interface Props { lugares: Lugar[]; onReportado: (evento: EventoVial) => void }

export default function FormularioReporte({ lugares, onReportado }: Props) {
  const [texto, setTexto] = useState("");
  const [lugarId, setLugarId] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const enviar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setEnviando(true);
    setMensaje(null);
    const inicio = performance.now();
    try {
      const evento = await api.reportar(texto.trim(), lugarId || null);
      setTexto("");
      setLugarId("");
      onReportado(evento);
      const ms = Math.round(performance.now() - inicio);
      setMensaje({ tipo: "ok", texto: `Reporte publicado: ${TIPO_ETIQUETA[evento.tipo].toLowerCase()} en ${evento.lugar} (${ms} ms).` });
    } catch (err) {
      setMensaje({ tipo: "error", texto: err instanceof Error ? err.message : "No se pudo publicar el reporte. Revisa la conexión e inténtalo otra vez." });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="bloque reporte" onSubmit={enviar}>
      <h2>Reportar un incidente</h2>
      <label htmlFor="texto">Cuenta qué pasa y dónde</label>
      <textarea id="texto" value={texto} onChange={(e) => setTexto(e.target.value)} minLength={5} maxLength={500} required rows={3}
        placeholder="Por ejemplo: bloqueo en el puente Maravillas de Juliaca" />
      <div className="ejemplos" aria-label="Ejemplos de reporte">
        {EJEMPLOS.map((e) => <button type="button" key={e.corto} onClick={() => setTexto(e.texto)}>{e.corto}</button>)}
      </div>
      <label htmlFor="lugar">Lugar</label>
      <select id="lugar" value={lugarId} onChange={(e) => setLugarId(e.target.value)}>
        <option value="">Detectar desde el texto</option>
        {lugares.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
      </select>
      <button className="primario" type="submit" disabled={enviando || texto.trim().length < 5}>
        {enviando ? "Publicando…" : "Publicar reporte"}
      </button>
      {mensaje && <p className={`mensaje ${mensaje.tipo}`} role="status">{mensaje.texto}</p>}
    </form>
  );
}
