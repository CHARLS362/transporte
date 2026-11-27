"use client";

import { ESTADO_RUTA_COLOR, ESTADO_RUTA_ETIQUETA, type EstadoRuta } from "@/lib/api";

interface Props {
  rutas: EstadoRuta[];
  seleccionada: string | null;
  onSeleccionar: (id: string | null) => void;
  titulo: string;
}

/** ¿Mi ruta está circulando? Una fila por ruta; al tocarla, el mapa la encuadra y resalta. */
export default function EstadoRutas({ rutas, seleccionada, onSeleccionar, titulo }: Props) {
  const cuenta = (e: EstadoRuta["estado"]) => rutas.filter((r) => r.estado === e).length;
  return (
    <section className="bloque" aria-labelledby="titulo-rutas">
      <h2 id="titulo-rutas">{titulo}</h2>
      <p className="resumen-rutas">
        <span><b>{cuenta("fluida")}</b> fluidas</span>
        <span><b>{cuenta("lenta")}</b> lentas</span>
        <span><b>{cuenta("interrumpida")}</b> interrumpidas</span>
      </p>
      {rutas.length === 0 ? <p className="vacio">No hay rutas registradas en esta zona.</p> : (
        <ul className="rutas">
          {rutas.map((r) => (
            <li key={r.id}>
              <button className="ruta" aria-pressed={seleccionada === r.id}
                onClick={() => onSeleccionar(seleccionada === r.id ? null : r.id)}
                aria-label={`${r.codigo}: ${ESTADO_RUTA_ETIQUETA[r.estado]}${r.eventos.length ? `, ${r.eventos.length} incidentes cerca` : ""}. Ver en el mapa`}>
                <span className="ruta-codigo">{r.codigo}</span>
                <span className="ruta-nombre">{r.nombre.replace(/\s*\(.*\)\s*$/, "")}</span>
                <span className="ruta-estado" style={{ background: ESTADO_RUTA_COLOR[r.estado] }}>{ESTADO_RUTA_ETIQUETA[r.estado]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
