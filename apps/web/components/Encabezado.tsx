import type { Resumen } from "@/lib/api";

interface Props { resumen: Resumen | null; conectado: boolean }

function Hito({ valor, etiqueta, alerta = false }: { valor: number | string; etiqueta: string; alerta?: boolean }) {
  return (
    <div className={`hito${alerta ? " hito-alerta" : ""}`}>
      <span className="hito-valor">{valor}</span>
      <span className="hito-etiqueta">{etiqueta}</span>
    </div>
  );
}

export default function Encabezado({ resumen, conectado }: Props) {
  const sev = resumen?.por_severidad ?? {};
  const tipo = resumen?.por_tipo ?? {};
  const graves = (sev.alta ?? 0) + (sev.critica ?? 0);
  const clima = (tipo.granizo ?? 0) + (tipo.neblina ?? 0) + (tipo.helada ?? 0);
  const v = (n: number) => (resumen ? n : "–");

  return (
    <header className="encabezado">
      <div className="marca">
        <img src="/brand/logo.svg" alt="" width={44} height={44} />
        <div>
          <h1>AltiplanoFlow AI</h1>
          <p>Estado de las vías de Puno, Juliaca y el aeropuerto, en tiempo real</p>
        </div>
      </div>
      <div className="hitos" aria-label="Resumen del estado vial">
        <Hito valor={v(resumen?.activos ?? 0)} etiqueta="eventos activos" />
        <Hito valor={v(graves)} etiqueta="graves" alerta={graves > 0} />
        <Hito valor={v(tipo.bloqueo ?? 0)} etiqueta="bloqueos" />
        <Hito valor={v(clima)} etiqueta="alertas de clima" />
      </div>
      <p className={`conexion ${conectado ? "ok" : "caido"}`} aria-live="polite">
        <span className="punto" aria-hidden="true" />
        {conectado ? "En vivo" : "Sin conexión con la API"}
      </p>
    </header>
  );
}
