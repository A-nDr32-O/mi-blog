import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "BlogHub", template: "%s · BlogHub" },
  description: "Un blog de la comunidad: publica, comenta y comparte.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen antialiased">
        <Header />
        {children}
        <footer className="mx-auto max-w-3xl px-4 pb-10 pt-16 text-center text-xs text-neutral-500">
          <div className="linea-marca mx-auto mb-6 w-40 opacity-50" />
          <span className="font-semibold text-neutral-300">
            Blog<span className="texto-marca">Hub</span>
          </span>{" "}
          · escribe, comenta y comparte
        </footer>
      </body>
    </html>
  );
}