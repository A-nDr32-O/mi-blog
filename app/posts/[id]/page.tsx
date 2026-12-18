import Link from "next/link";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { urlImagen } from "@/lib/imagenes";
import { getUsuario } from "@/lib/session";
import {
  borrarPost,
  denunciarPost,
  crearComentario,
  borrarComentario,
} from "@/app/actions";

export const dynamic = "force-dynamic";

const MENSAJES_DENUNCIA: Record<string, string> = {
  ok: "Gracias, recibimos tu denuncia.",
  invalida: "Escribe un motivo de entre 3 y 300 caracteres.",
  limite: "Llegaste al máximo de denuncias de hoy.",
};

const MENSAJES_COMENTARIO: Record<string, string> = {
  invalido: "El comentario debe tener entre 1 y 1000 caracteres.",
  limite: "Comentaste demasiado en poco tiempo. Inténtalo más tarde.",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await prisma.post.findUnique({
    where: { id },
    select: { title: true },
  });
  return { title: post?.title ?? "Post no encontrado" };
}

export default async function VerPost({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ denuncia?: string; comentario?: string }>;
}) {
  const { id } = await params;
  const { denuncia, comentario } = await searchParams;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true } },
      image: { select: { id: true } },
    },
  });
  if (!post) notFound();

  const comentarios = await prisma.comment.findMany({
    where: { postId: id },
    orderBy: { createdAt: "asc" },
    include: { author: { select: { id: true, name: true } } },
  });

  const usuario = await getUsuario();
  const esDueno = usuario?.id === post.authorId;
  const puedeBorrar = esDueno || usuario?.esAdmin;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/" className="group inline-flex items-center gap-1 text-sm text-neutral-400 transition-colors hover:text-marca-verde">
        <span className="transition-transform group-hover:-translate-x-1">←</span> Volver
      </Link>

      <article className="card animar-entrada mt-4 sm:p-8">
      <h1 className="text-3xl font-bold tracking-tight text-marca-crema sm:text-4xl">{post.title}</h1>
      <div className="linea-marca mt-4 w-24 opacity-70" />
      <p className="mt-3 text-sm text-neutral-400">
        Por{" "}
        <Link href={`/usuarios/${post.author.id}`} className="font-medium text-neutral-200 hover:text-marca-verde hover:underline">
          {post.author.name}
        </Link>{" "}
        · {post.createdAt.toLocaleDateString("es-CO")}
      </p>

      {post.image && (
        <figure className="mt-6 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950/60">
          {/* eslint-disable-next-line @next/next/no-img-element -- se sirve tal cual para que los GIF sigan animados */}
          <img
            src={urlImagen(post.image.id)}
            alt={`Imagen del post: ${post.title}`}
            className="mx-auto max-h-[32rem] w-auto object-contain"
          />
        </figure>
      )}

      <p className="mt-6 whitespace-pre-wrap text-[1.05rem] leading-relaxed text-neutral-200">{post.content}</p>
      </article>

      {puedeBorrar && (
        <div className="mt-8 flex gap-3">
          {esDueno && (
            <Link href={`/posts/${post.id}/editar`} className="btn-secondary">
              Editar
            </Link>
          )}
          <form action={borrarPost.bind(null, post.id)}>
            <button className="btn-danger">
              Borrar{!esDueno && " (moderador)"}
            </button>
          </form>
        </div>
      )}

      {denuncia && MENSAJES_DENUNCIA[denuncia] && (
        <p className="mt-6 text-sm text-neutral-300">{MENSAJES_DENUNCIA[denuncia]}</p>
      )}

      {usuario && !esDueno && (
        <details className="mt-6 text-sm">
          <summary className="cursor-pointer text-neutral-400">
            Denunciar este post
          </summary>
          <form
            action={denunciarPost.bind(null, post.id)}
            className="mt-2 flex flex-col gap-2"
          >
            <textarea
              name="reason"
              required
              minLength={3}
              maxLength={300}
              rows={3}
              placeholder="¿Qué problema tiene este post?"
              className="input"
            />
            <button className="btn-danger self-start">Enviar denuncia</button>
          </form>
        </details>
      )}

      <section id="comentarios" className="animar-entrada mt-12" style={{ "--i": 2 } as CSSProperties}>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-marca-crema">
          Comentarios <span className="insignia">{comentarios.length}</span>
        </h2>

        {comentario && MENSAJES_COMENTARIO[comentario] && (
          <p className="mb-3 text-sm text-red-400">{MENSAJES_COMENTARIO[comentario]}</p>
        )}

        {comentarios.length === 0 && (
          <p className="text-sm text-neutral-500">Sé el primero en comentar.</p>
        )}

        <div className="flex flex-col gap-3">
          {comentarios.map((c, i) => {
            const puedeBorrarComentario =
              usuario &&
              (usuario.esAdmin ||
                c.authorId === usuario.id ||
                post.authorId === usuario.id);
            return (
              <div
                key={c.id}
                className="animar-entrada rounded-lg border border-neutral-800 border-l-2 border-l-marca-verde-osc bg-neutral-900/40 p-4 transition-colors hover:border-l-marca-naranja"
                style={{ "--i": Math.min(i + 3, 12) } as CSSProperties}
              >
                <p className="text-sm text-neutral-400">
                  <Link
                    href={`/usuarios/${c.author.id}`}
                    className="font-medium text-neutral-200 hover:underline"
                  >
                    {c.author.name}
                  </Link>{" "}
                  · {c.createdAt.toLocaleDateString("es-CO")}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm">{c.content}</p>
                {puedeBorrarComentario && (
                  <form action={borrarComentario.bind(null, c.id)} className="mt-2">
                    <button className="text-xs text-red-400 hover:underline">
                      Borrar
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>

        {usuario ? (
          <form
            action={crearComentario.bind(null, post.id)}
            className="mt-5 flex flex-col gap-2"
          >
            <textarea
              name="content"
              required
              maxLength={1000}
              rows={3}
              placeholder="Escribe un comentario..."
              className="input"
            />
            <button className="btn self-start">Comentar</button>
          </form>
        ) : (
          <p className="mt-5 text-sm text-neutral-400">
            <Link href="/login" className="link">Inicia sesión</Link> para comentar.
          </p>
        )}
      </section>
    </main>
  );
}