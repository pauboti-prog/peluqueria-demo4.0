import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: "Peluquería Demo | Corte, degradado y barba",
  description: "Barbería de barrio. Reserva corte, degradado o barba online, de lunes a sábado.",
};
export const viewport: Viewport = { themeColor: "#f3f2ee" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${archivo.variable} bg-background`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
