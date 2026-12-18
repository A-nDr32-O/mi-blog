import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { getUsuario } from "@/lib/session";
import {
  resolverDenuncia,
  borrarPostAdmin,
  bloquearUsuario,
  desbloquearUsuario,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function Admin() {
  const yo = await getUsuario();
  if (!yo?.esAdmin) notFound();

  const [denuncias, posts, usuarios] = await Promise.all([
    prisma.report.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      include: {
        post: {
          select: {
            id: true,
            title: true,
            author: { select: { id: true, name: true } },
          },
        },
        reporter: { select: { name: true } },
      },
    }),
    prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { author: { select: { name: true } } },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        banned: true,
        _count: { select: { posts: true } },
      },
    }),
  ]);

  return (
    <main className="animar-entrada mx-auto max-w-4xl px-4 py-8">
      <Link href="/" className="link text-sm">← Volver al inicio</Link>
      <h1 className="mt-4 mb-8 text-3xl font-bold text-marca-crema">Panel de <span className="texto-marca">administración</span></h1>

      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-3">
          Denuncias pendientes ({denuncias.length})
        </h2>
        {denuncias.length === 0 && (
          <p className="text-gray-400 text-sm">No hay denuncias pendientes.</p>
        )}
        {denuncias.map((d) => (
          <div key={d.id} className="card mb-2 !p-4 text-sm">
            <p>
              <Link href={`/posts/${d.post.id}`} className="underline font-semibold">
                {d.post.title}
              </Link>{" "}
              <span className="text-gray-400">de {d.post.author.name}</span>
            </p>
            <p className="mt-1">
              Motivo: {d.reason}{" "}
              <span className="text-gray-400">(denuncia de {d.reporter.name})</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              <form action={resolverDenuncia.bind(null, d.id)}>
                <button className="underline">Descartar denuncia</button>
              </form>
              <form action={borrarPostAdmin.bind(null, d.post.id)}>
                <button className="underline text-red-500">Borrar post</button>
              </form>
              <form action={bloquearUsuario.bind(null, d.post.author.id)}>
                <button className="underline text-red-500">Bloquear autor</button>
              </form>
            </div>
          </div>
        ))}
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-3">Últimos posts</h2>
        {posts.map((p) => (
          <div key={p.id} className="flex items-center justify-between border-b border-gray-800 py-2 text-sm">
            <span>
              <Link href={`/posts/${p.id}`} className="underline">{p.title}</Link>{" "}
              <span className="text-gray-400">de {p.author.name}</span>
            </span>
            <form action={borrarPostAdmin.bind(null, p.id)}>
              <button className="underline text-red-500">Borrar</button>
            </form>
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-3">Usuarios</h2>
        {usuarios.map((u) => (
          <div key={u.id} className="flex items-center justify-between border-b border-gray-800 py-2 text-sm">
            <span>
              {u.name} <span className="text-gray-400">· {u.email} · {u._count.posts} posts</span>
              {u.role === "ADMIN" && <span className="insignia ml-2">admin</span>}
              {u.banned && <span className="ml-2 text-red-500">bloqueado</span>}
            </span>
            {u.role !== "ADMIN" && u.id !== yo.id && (
              u.banned ? (
                <form action={desbloquearUsuario.bind(null, u.id)}>
                  <button className="underline">Desbloquear</button>
                </form>
              ) : (
                <form action={bloquearUsuario.bind(null, u.id)}>
                  <button className="underline text-red-500">Bloquear</button>
                </form>
              )
            )}
          </div>
        ))}
      </section>
    </main>
  );
}