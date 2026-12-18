import Link from "next/link";
import AuthBar from "@/components/AuthBar";
import { getUsuario } from "@/lib/session";

export default async function Header() {
  const usuario = await getUsuario();

  return (
    <header className="sticky top-0 z-10 border-b border-neutral-800 bg-neutral-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Mi Blog
        </Link>
        <AuthBar esAdmin={usuario?.esAdmin ?? false} />
      </div>
    </header>
  );
}