import Link from "next/link";
import Image from "next/image";
import AuthBar from "@/components/AuthBar";
import { getUsuario } from "@/lib/session";

export default async function Header() {
  const usuario = await getUsuario();

  return (
    <header className="sticky top-0 z-10 bg-neutral-950/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="logo-marca">
            <Image src="/icono.svg" alt="" width={28} height={30} preload />
          </span>
          <span className="text-lg font-bold tracking-tight text-marca-crema">
            Blog<span className="texto-marca">Hub</span>
          </span>
        </Link>
        <AuthBar esAdmin={usuario?.esAdmin ?? false} />
      </div>
      <div className="linea-marca opacity-60" />
    </header>
  );
}
