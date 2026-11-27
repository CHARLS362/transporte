"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import Encabezado from "@/components/Encabezado";
import FormularioReporte from "@/components/FormularioReporte";
import EstadoRutas from "@/components/EstadoRutas";
import ListaEventos from "@/components/ListaEventos";
import PlanificarCierre from "@/components/PlanificarCierre";
import { AlertasConductor, SelectorRol, VeredictoAeropuerto } from "@/components/PanelesRol";
import { api, ESTADO_RUTA_COLOR, ESTADO_RUTA_ETIQUETA, SEVERIDAD_COLOR, type EstadoRutaNivel, type Severidad } from "@/lib/api";
import { useAlertaHablada, useEstadoVial } from "@/lib/hooks";
import { enVista, resumenDe, VISTAS, type Vista } from "@/lib/ciudades";
import { CORREDOR_AEROPUERTO, esGrave, type Rol } from "@/lib/roles";

const MapaEventos = dynamic(() => import("@/components/MapaEventos"), {
  ssr: false,
  loading: () => <div className="mapa mapa-cargando">Cargando mapa…</div>,
});

export default function Tablero() {
  const { eventos: todos, resumen: resumenRegion, lugares, corredores, estadoRutas, conectado, refrescar } = useEstadoVial();
  const { reproduciendo, escuchar, escucharVarias } = useAlertaHablada();
  const [rol, setRol] = useState<Rol>("municipal");
  const [seleccionado, setSeleccionado] = useState<string | null>(null);
  const [vista3d, setVista3d] = useState(true);
  const [vehiculos, setVehiculos] = useState(0);
  const [vista, setVista] = useState<Vista>("puno");
  const [rutaSeleccionada, setRutaSeleccionada] = useState<string | null>(null);

  // Cada ciudad ve solo lo suyo: lista, indicadores y alertas se filtran por el encuadre activo.
  const eventos = useMemo(() => todos.filter((e) => enVista(e, vista)), [todos, vista]);
  const resumen = useMemo(() => (vista === "corredor" ? resumenRegion : resumenDe(eventos)), [vista, resumenRegion, eventos]);
  const lugaresVista = useMemo(() => lugares.filter((l) => enVista(l, vista)), [lugares, vista]);

  // Rutas que pasan por la ciudad activa (algún vértice dentro del encuadre).
  const rutasVista = useMemo(() => {
    const enZona = new Set((corredores?.features ?? [])
      .filter((f) => f.geometry.type === "LineString" && (f.geometry.coordinates as number[][]).some(([lon, lat]) => enVista({ lon, lat }, vista)))
      .map((f) => String(f.properties?.id)));
    return estadoRutas.filter((r) => enZona.has(r.id));
  }, [corredores, estadoRutas, vista]);

  const graves = useMemo(() => eventos.filter(esGrave), [eventos]);
  const eventosRuta = useMemo(() => todos.filter((e) => e.corredor_id === CORREDOR_AEROPUERTO), [todos]);

  const resolver = async (id: string) => {
    await api.resolver(id).catch(() => undefined);
    if (seleccionado === id) setSeleccionado(null);
    refrescar();
  };
  const alReportar = (id: string) => { refrescar(); setSeleccionado(id); };
  const lista = {
    conectado, seleccionado, reproduciendo, onSeleccionar: setSeleccionado, onEscuchar: escuchar,
  };

  const rutasProps = { rutas: rutasVista, seleccionada: rutaSeleccionada, onSeleccionar: setRutaSeleccionada };
  // Reportar es una acción, no información: se ofrece plegada al final para no desplazar lo que importa.
  const reporte = (
    <details className="bloque reporte-plegable">
      <summary>Reportar un incidente</summary>
      <FormularioReporte lugares={lugaresVista.length ? lugaresVista : lugares} onReportado={(e) => alReportar(e.id)} />
    </details>
  );

  return (
    <div className="app">
      <Encabezado resumen={resumen} conectado={conectado} ambito={VISTAS[vista].etiqueta} />
      <p className="aviso-demo" role="note">Datos de demostración: los eventos precargados y la flota en el mapa son simulados.</p>

      <main className="contenido">
        <div className="columna-mapa">
          <MapaEventos eventos={rol === "turista" ? eventosRuta : eventos} corredores={corredores} seleccionado={seleccionado}
            estadoRutas={estadoRutas} rutaSeleccionada={rutaSeleccionada}
            vista3d={vista3d} vista={vista} onSeleccionar={setSeleccionado} onFlota={setVehiculos} />
          <div className="ciudades" role="group" aria-label="Ciudad">
            {(Object.keys(VISTAS) as Vista[]).map((v) => (
              <button key={v} aria-pressed={vista === v} onClick={() => { setVista(v); setSeleccionado(null); setRutaSeleccionada(null); }}>
                {VISTAS[v].etiqueta}
              </button>
            ))}
          </div>
          <section className="hud" aria-label="Leyenda del mapa">
            <p className="hud-flota"><span className="hud-vehiculo" aria-hidden="true" /><strong>{vehiculos}</strong> vehículos en ruta <em>(simulación)</em></p>
            <ul className="hud-fila" aria-label="Severidad">
              {(Object.keys(SEVERIDAD_COLOR) as Severidad[]).map((s) => (
                <li key={s}><i style={{ background: SEVERIDAD_COLOR[s] }} />{s}</li>
              ))}
            </ul>
            <ul className="hud-fila hud-corredores" aria-label="Estado de rutas">
              {(Object.keys(ESTADO_RUTA_COLOR) as EstadoRutaNivel[]).map((e) => (
                <li key={e}><b style={{ background: ESTADO_RUTA_COLOR[e] }} />{ESTADO_RUTA_ETIQUETA[e]}</li>
              ))}
              <li><b style={{ background: "#C47F0A" }} />PE-3S</li>
              <li><b style={{ background: "#2E6FA8" }} />Urbana</li>
            </ul>
            <p className="hud-nota">Columnas 3D: más altas = más graves</p>
          </section>
          <div className="camara">
            <button aria-pressed={vista3d} onClick={() => setVista3d(true)}>Vista 3D</button>
            <button aria-pressed={!vista3d} onClick={() => setVista3d(false)}>Vista plana</button>
          </div>
        </div>

        <aside className="riel">
          <SelectorRol rol={rol} onCambiar={(r) => { setRol(r); setSeleccionado(null); }} />

          {rol === "municipal" && (<>
            <EstadoRutas {...rutasProps} titulo={`Rutas en ${VISTAS[vista].etiqueta}`} />
            <PlanificarCierre lugares={lugaresVista.length ? lugaresVista : lugares} onVerRuta={setRutaSeleccionada}
              onProgramado={(id) => alReportar(id)} />
            <ListaEventos {...lista} eventos={eventos} onResolver={resolver} titulo={`Por atender en ${VISTAS[vista].etiqueta}`} />
            {reporte}
          </>)}

          {rol === "pasajero" && (<>
            <EstadoRutas {...rutasProps} titulo="¿Cómo está mi ruta?" />
            <ListaEventos {...lista} eventos={eventos} titulo={`Incidentes en ${VISTAS[vista].etiqueta}`} vacio="Sin incidentes reportados. Buen viaje." />
            {reporte}
          </>)}

          {rol === "conductor" && (<>
            <AlertasConductor graves={graves} reproduciendo={reproduciendo} onEscucharTodas={escucharVarias} />
            <EstadoRutas {...rutasProps} titulo="Estado de las vías" />
            <ListaEventos {...lista} eventos={eventos} titulo="Todas las alertas" vacio="Vía libre: no hay alertas activas." />
          </>)}

          {rol === "turista" && (<>
            <VeredictoAeropuerto eventos={todos} />
            <ListaEventos {...lista} eventos={eventosRuta} titulo="En la ruta al aeropuerto" vacio="No hay incidentes en la ruta al aeropuerto." />
          </>)}
        </aside>
      </main>

      <footer className="pie">
        <span>Arquitectura limpia con FastAPI, Next.js y MapLibre</span>
        <span>Voz con ElevenLabs y respaldo del navegador</span>
        <span>Mapa © colaboradores de OpenStreetMap</span>
      </footer>
    </div>
  );
}
