"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function AuthBar({ esAdmin = false }: { esAdmin?: boolean }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <span className="inline-block h-8 w-24 animate-pulse rounded-lg bg-neutral-800/70" aria-label="Cargando" />;
  }

  if (!session) {
    return (
      <nav className="flex items-center gap-3 text-sm">
        <Link href="/login" className="nav-link">
          Iniciar sesión
        </Link>
        <Link href="/registro" className="btn">Registrarme</Link>
      </nav>
    );
  }

  return (
    <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm">
      <Link href="/posts/nuevo" className="btn">Nuevo post</Link>
      {esAdmin && (
        <Link href="/admin" className="nav-link">
          Admin
        </Link>
      )}
      <Link
        href={`/usuarios/${session.user.id}`}
        className="nav-link"
      >
        {session.user.name}
      </Link>
      <button
        onClick={async () => {
          await authClient.signOut();
          router.push("/");
          router.refresh();
        }}
        className="text-neutral-400 hover:text-white"
      >
        Salir
      </button>
    </nav>
  );
}