import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MineCore — Control Operativo Minero",
  description: "Plataforma SaaS offline-first para digitalizar y optimizar operaciones en el frente de mina. Control de avances, explosivos, maquinaria y seguridad HSE en tiempo real.",
  keywords: "minería, control operativo, reporte de frente, explosivos, HSE, offline-first",
  authors: [{ name: "MineCore" }],
  robots: "noindex, nofollow",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0a0c10" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
