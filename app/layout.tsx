import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Mi Blog", template: "%s · Mi Blog" },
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
        <footer className="mx-auto max-w-3xl px-4 py-10 text-center text-xs text-neutral-600">
          Mi Blog · hecho con Next.js
        </footer>
      </body>
    </html>
  );
}