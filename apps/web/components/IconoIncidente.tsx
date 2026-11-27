import type { TipoEvento } from "@/lib/api";
import { ICONOS } from "@/lib/iconos";

// Las cadenas SVG son constantes propias del proyecto (lib/iconos.ts), nunca datos de usuario.
export default function IconoIncidente({ tipo, size = 20 }: { tipo: TipoEvento | "voz"; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
      dangerouslySetInnerHTML={{ __html: ICONOS[tipo] }} />
  );
}
