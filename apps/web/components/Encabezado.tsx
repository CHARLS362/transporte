"use client";

import { useEffect, useState } from "react";
import type { Resumen } from "@/lib/api";

interface Props { resumen: Resumen | null; conectado: boolean; ambito: string }

function useHoraPuno() {
  const [hora, setHora] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("es-PE", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "America/Lima", hour12: false });
    const tick = () => setHora(fmt.format(new Date()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return hora;
}

function Dato({ valor, etiqueta, tono }: { valor: number | string; etiqueta: string; tono?: "grave" }) {
  return (
    <div className={`dato${tono ? ` dato-${tono}` : ""}`}>
      <span className="dato-valor">{valor}</span>
      <span className="dato-etiqueta">{etiqueta}</span>
    </div>
  );
}

export default function Encabezado({ resumen, conectado, ambito }: Props) {
  const hora = useHoraPuno();
  const sev = resumen?.por_severidad ?? {};
  const tipo = resumen?.por_tipo ?? {};
  const graves = (sev.alta ?? 0) + (sev.critica ?? 0);
  const clima = (tipo.granizo ?? 0) + (tipo.neblina ?? 0) + (tipo.helada ?? 0);
  const v = (n: number) => (resumen ? n : "–");

  return (
    <header className="mando">
      <div className="marca">
        <img src="/brand/logo.svg" alt="" width={36} height={36} />
        <div>
          <h1>AltiplanoFlow</h1>
          <p>Centro de monitoreo vial de {ambito}</p>
        </div>
      </div>

      <div className="tablero-datos" aria-label={`Resumen del estado vial en ${ambito}`}>
        <Dato valor={v(resumen?.activos ?? 0)} etiqueta="Eventos activos" />
        <Dato valor={v(graves)} etiqueta="Graves" tono={graves > 0 ? "grave" : undefined} />
        <Dato valor={v(tipo.bloqueo ?? 0)} etiqueta="Bloqueos" />
        <Dato valor={v(clima)} etiqueta="Clima adverso" />
      </div>

      <div className="estado">
        <time className="reloj" aria-label="Hora de Puno">{hora}<small>PET</small></time>
        <p className={`conexion ${conectado ? "ok" : "caido"}`} aria-live="polite">
          <span className="punto" aria-hidden="true" />{conectado ? "En vivo" : "Sin conexión"}
        </p>
      </div>
    </header>
  );
}
