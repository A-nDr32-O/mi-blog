import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { getUsuario } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const u = await prisma.user.findUnique({
    where: { id },
    select: { name: true },
  });
  return { title: u?.name ?? "Usuario no encontrado" };
}

export default async function Perfil({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const perfil = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      bio: true,
      createdAt: true,
      banned: true,
      posts: {
        where: { published: true },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          createdAt: true,
          _count: { select: { comments: true } },
        },
      },
      _count: { select: { comments: true } },
    },
  });
  if (!perfil) notFound();

  const yo = await getUsuario();
  if (perfil.banned && !yo?.esAdmin) notFound();
  const esMio = yo?.id === perfil.id;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="card animar-entrada flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full avatar-marca text-xl font-bold">
          {perfil.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold text-marca-crema">{perfil.name}</h1>
          <p className="text-sm text-neutral-400">
            Miembro desde {perfil.createdAt.toLocaleDateString("es-CO")} ·{" "}
            {perfil.posts.length} {perfil.posts.length === 1 ? "post" : "posts"} ·{" "}
            {perfil._count.comments}{" "}
            {perfil._count.comments === 1 ? "comentario" : "comentarios"}
          </p>
          {perfil.bio && (
            <p className="mt-3 whitespace-pre-wrap text-neutral-300">{perfil.bio}</p>
          )}
          {esMio && (
            <Link href="/perfil" className="btn-secondary mt-4">
              Editar perfil
            </Link>
          )}
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-widest text-marca-verde">Posts</h2>
      {perfil.posts.length === 0 && (
        <p className="text-sm text-neutral-500">Todavía no ha publicado nada.</p>
      )}
      <div className="flex flex-col gap-2">
        {perfil.posts.map((p, i) => (
          <Link
            key={p.id}
            href={`/posts/${p.id}`}
            className="card card-interactiva animar-entrada !py-3"
            style={{ "--i": Math.min(i + 1, 12) } as React.CSSProperties}
          >
            <span className="font-medium">{p.title}</span>
            <span className="ml-2 text-sm text-neutral-500">
              {p.createdAt.toLocaleDateString("es-CO")} · {p._count.comments} com.
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}