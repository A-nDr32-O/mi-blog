"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function AuthBar({ esAdmin = false }: { esAdmin?: boolean }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <span className="text-sm text-neutral-500">...</span>;
  }

  if (!session) {
    return (
      <nav className="flex items-center gap-3 text-sm">
        <Link href="/login" className="text-neutral-300 hover:text-white">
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
        <Link href="/admin" className="text-neutral-300 hover:text-white">
          Admin
        </Link>
      )}
      <Link
        href={`/usuarios/${session.user.id}`}
        className="text-neutral-300 hover:text-white"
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