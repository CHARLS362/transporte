import type { TipoEvento } from "@/lib/api";

// Íconos propios (rejilla 24×24, trazo 2 px). Fuente única para la UI (React) y el mapa (imágenes MapLibre).
export const ICONOS: Record<TipoEvento | "voz", string> = {
  bloqueo: '<rect x="3" y="9" width="18" height="6" rx="1"/><path d="M7 9l-3 6M12 9l-3 6M17 9l-3 6M21 9l-3 6M6 15v5M18 15v5"/>',
  accidente: '<path d="M5 16l1.5-5h11L19 16"/><rect x="3.5" y="16" width="17" height="3" rx="1"/><path d="M12 3v3M8 4.5l1.5 2M16 4.5l-1.5 2"/>',
  granizo: '<path d="M7 14a4.5 4.5 0 1 1 .8-8.9A5.5 5.5 0 0 1 18 7a3.5 3.5 0 0 1-.5 7H7z"/><circle cx="8" cy="18" r="1"/><circle cx="12" cy="20" r="1"/><circle cx="16" cy="18" r="1"/>',
  neblina: '<path d="M4 8h12M4 12h16M8 16h12M4 20h10"/>',
  helada: '<path d="M12 2v20M4 6.5l16 11M20 6.5l-16 11M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>',
  obra: '<path d="M12 3l9 17H3z"/><path d="M8.5 13.5h7M7 16.5h10"/>',
  congestion: '<rect x="2.5" y="10" width="8" height="6" rx="1.5"/><rect x="13.5" y="10" width="8" height="6" rx="1.5"/><path d="M4.5 16v2M8.5 16v2M15.5 16v2M19.5 16v2M5 10l1-3h3l1 3M16 10l1-3h3l1 3"/>',
  otro: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>',
  voz: '<path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
};

/** SVG completo como data URL, para registrar el ícono como imagen del mapa. */
export function iconoDataUrl(tipo: TipoEvento, color = "#ffffff", px = 48): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONOS[tipo]}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
