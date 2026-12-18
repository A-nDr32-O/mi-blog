import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { urlImagen } from "@/lib/imagenes";
import { getUsuario } from "@/lib/session";
import BotonVolver from "@/components/BotonVolver";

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
          image: { select: { id: true } },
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
      <BotonVolver className="mb-4" />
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
            className="card card-interactiva animar-entrada group flex items-center gap-4 !p-3"
            style={{ "--i": Math.min(i + 1, 12) } as React.CSSProperties}
          >
            {p.image ? (
              <span className="imagen-cargando relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-950">
                {/* eslint-disable-next-line @next/next/no-img-element -- se sirve tal cual para que los GIF sigan animados */}
                <img
                  src={urlImagen(p.image.id)}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </span>
            ) : (
              <span className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-neutral-800/60 text-xl text-neutral-600" aria-hidden>
                ✎
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate font-medium text-marca-crema transition-colors group-hover:text-marca-naranja">{p.title}</span>
              <span className="text-sm text-neutral-500">
                {p.createdAt.toLocaleDateString("es-CO", { timeZone: "America/Bogota" })} · {p._count.comments}{" "}
                {p._count.comments === 1 ? "comentario" : "comentarios"}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}