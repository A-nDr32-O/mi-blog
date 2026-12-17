"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function AuthBar({ esAdmin = false }: { esAdmin?: boolean }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <p className="text-gray-400 text-sm">Cargando...</p>;

  if (!session) {
    return (
      <div className="flex gap-4 text-sm">
        <Link href="/login" className="underline">Iniciar sesión</Link>
        <Link href="/registro" className="underline">Registrarme</Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 text-sm">
      <span>Hola, {session.user.name}</span>
      <Link href="/posts/nuevo" className="underline">Nuevo post</Link>
      {esAdmin && <Link href="/admin" className="underline">Admin</Link>}
      <button
        onClick={async () => {
          await authClient.signOut();
          router.refresh();
        }}
        className="underline"
      >
        Cerrar sesión
      </button>
    </div>
  );
}