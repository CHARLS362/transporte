"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import Encabezado from "@/components/Encabezado";
import FormularioReporte from "@/components/FormularioReporte";
import ListaEventos from "@/components/ListaEventos";
import { AlertasConductor, SelectorRol, VeredictoAeropuerto } from "@/components/PanelesRol";
import { api, SEVERIDAD_COLOR, type Severidad } from "@/lib/api";
import { useAlertaHablada, useEstadoVial } from "@/lib/hooks";
import { enVista, resumenDe, VISTAS, type Vista } from "@/lib/ciudades";
import { CORREDOR_AEROPUERTO, esGrave, type Rol } from "@/lib/roles";

const MapaEventos = dynamic(() => import("@/components/MapaEventos"), {
  ssr: false,
  loading: () => <div className="mapa mapa-cargando">Cargando mapa…</div>,
});

export default function Tablero() {
  const { eventos: todos, resumen: resumenRegion, lugares, corredores, conectado, refrescar } = useEstadoVial();
  const { reproduciendo, escuchar, escucharVarias } = useAlertaHablada();
  const [rol, setRol] = useState<Rol>("municipal");
  const [seleccionado, setSeleccionado] = useState<string | null>(null);
  const [vista3d, setVista3d] = useState(true);
  const [vehiculos, setVehiculos] = useState(0);
  const [vista, setVista] = useState<Vista>("puno");

  // Cada ciudad ve solo lo suyo: lista, indicadores y alertas se filtran por el encuadre activo.
  const eventos = useMemo(() => todos.filter((e) => enVista(e, vista)), [todos, vista]);
  const resumen = useMemo(() => (vista === "corredor" ? resumenRegion : resumenDe(eventos)), [vista, resumenRegion, eventos]);
  const lugaresVista = useMemo(() => lugares.filter((l) => enVista(l, vista)), [lugares, vista]);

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

  return (
    <div className="app">
      <Encabezado resumen={resumen} conectado={conectado} ambito={VISTAS[vista].etiqueta} />
      <p className="aviso-demo" role="note">Datos de demostración: los eventos precargados y la flota en el mapa son simulados.</p>

      <main className="contenido">
        <div className="columna-mapa">
          <MapaEventos eventos={rol === "turista" ? eventosRuta : eventos} corredores={corredores} seleccionado={seleccionado}
            vista3d={vista3d} vista={vista} onSeleccionar={setSeleccionado} onFlota={setVehiculos} />
          <div className="ciudades" role="group" aria-label="Ciudad">
            {(Object.keys(VISTAS) as Vista[]).map((v) => (
              <button key={v} aria-pressed={vista === v} onClick={() => { setVista(v); setSeleccionado(null); }}>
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
            <ul className="hud-fila hud-corredores" aria-label="Corredores">
              <li><b style={{ background: "#E0A43A" }} />Interprovincial PE-3S</li>
              <li><b style={{ background: "#7FA6CC" }} />Rutas urbanas Puno y Juliaca</li>
              <li><b className="punteado" />Lacustre</li>
            </ul>
          </section>
          <div className="camara">
            <button aria-pressed={vista3d} onClick={() => setVista3d(true)}>Vista 3D</button>
            <button aria-pressed={!vista3d} onClick={() => setVista3d(false)}>Vista plana</button>
          </div>
        </div>

        <aside className="riel">
          <SelectorRol rol={rol} onCambiar={(r) => { setRol(r); setSeleccionado(null); }} />

          {rol === "municipal" && (<>
            <FormularioReporte lugares={lugaresVista.length ? lugaresVista : lugares} onReportado={(e) => alReportar(e.id)} />
            <ListaEventos {...lista} eventos={eventos} onResolver={resolver} titulo={`Por atender en ${VISTAS[vista].etiqueta}`} />
          </>)}

          {rol === "pasajero" && (<>
            <FormularioReporte lugares={lugaresVista.length ? lugaresVista : lugares} onReportado={(e) => alReportar(e.id)} />
            <ListaEventos {...lista} eventos={eventos} titulo={`Incidentes en ${VISTAS[vista].etiqueta}`} vacio="Sin incidentes reportados. Buen viaje." />
          </>)}

          {rol === "conductor" && (<>
            <AlertasConductor graves={graves} reproduciendo={reproduciendo} onEscucharTodas={escucharVarias} />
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
