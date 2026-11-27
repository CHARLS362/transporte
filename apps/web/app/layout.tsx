import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], weight: ["400", "500", "700", "800"], display: "swap", variable: "--fuente" });

export const metadata: Metadata = {
  title: "AltiplanoFlow AI · Estado vial Puno",
  description: "Estado vial en tiempo real del corredor Puno–Juliaca–Aeropuerto: reportes ciudadanos verificados, mapa en vivo y alertas habladas.",
  icons: { icon: "/brand/logo.svg" },
  openGraph: { title: "AltiplanoFlow AI", description: "Estado vial en tiempo real de la Región Puno", images: ["/brand/hero.svg"] },
};

export const viewport: Viewport = { themeColor: "#0E3B5C", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
