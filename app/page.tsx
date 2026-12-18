import Link from "next/link";
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import type { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";
import { urlImagen } from "@/lib/imagenes";
import FiltrosPosts, { type Filtros } from "@/components/FiltrosPosts";

export const dynamic = "force-dynamic";

type Params = Record<string, string | string[] | undefined>;

// Las fechas del filtro se interpretan en hora de Colombia (UTC-5, sin horario de verano)
const ZONA = "-05:00";

function texto(v: string | string[] | undefined, max: number) {
  return (Array.isArray(v) ? v[0] : v ?? "").trim().slice(0, max);
}

function fechaValida(v: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00${ZONA}`)) ? v : "";
}

function leerFiltros(sp: Params): Filtros {
  let desde = fechaValida(texto(sp.desde, 10));
  let hasta = fechaValida(texto(sp.hasta, 10));
  // Si vienen al revés, se intercambian
  if (desde && hasta && desde > hasta) [desde, hasta] = [hasta, desde];
  return { q: texto(sp.q, 100), autor: texto(sp.autor, 50), desde, hasta };
}

function construirWhere(f: Filtros): Prisma.PostWhereInput {
  const where: Prisma.PostWhereInput = { published: true };
  if (f.q) where.title = { contains: f.q, mode: "insensitive" };
  if (f.autor) where.author = { name: { contains: f.autor, mode: "insensitive" } };
  if (f.desde || f.hasta) {
    where.createdAt = {
      ...(f.desde && { gte: new Date(`${f.desde}T00:00:00${ZONA}`) }),
      // "hasta" incluye todo ese día
      ...(f.hasta && { lt: new Date(new Date(`${f.hasta}T00:00:00${ZONA}`).getTime() + 86_400_000) }),
    };
  }
  return where;
}

// Resalta en el título el texto buscado
function resaltar(titulo: string, buscado: string): ReactNode {
  if (!buscado) return titulo;
  const i = titulo.toLowerCase().indexOf(buscado.toLowerCase());
  if (i === -1) return titulo;
  return (
    <>
      {titulo.slice(0, i)}
      <mark className="rounded bg-marca-naranja/25 px-0.5 text-inherit">{titulo.slice(i, i + buscado.length)}</mark>
      {titulo.slice(i + buscado.length)}
    </>
  );
}

export default async function Home({ searchParams }: { searchParams: Promise<Params> }) {
  const filtros = leerFiltros(await searchParams);
  const hayFiltros = Object.values(filtros).some(Boolean);

  const [posts, autores] = await Promise.all([
    prisma.post.findMany({
      where: construirWhere(filtros),
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, name: true } },
        _count: { select: { comments: true } },
        image: { select: { id: true } },
      },
    }),
    prisma.user.findMany({
      where: { banned: false, posts: { some: { published: true } } },
      orderBy: { name: "asc" },
      select: { name: true },
      take: 200,
    }),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <section className="animar-entrada mb-8 flex items-center gap-5">
        <Image
          src="/icono.svg"
          alt=""
          width={64}
          height={69}
          className="logo-marca hidden shrink-0 drop-shadow-[0_6px_18px_rgba(239,160,71,0.25)] sm:block"
        />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-marca-crema sm:text-4xl">
            Historias de la <span className="texto-marca">comunidad</span>
          </h1>
          <p className="mt-2 text-neutral-400">
            Lee, comenta y comparte lo que escriben otros. O empieza tu propia historia.
          </p>
        </div>
      </section>

      <FiltrosPosts
        filtros={filtros}
        autores={[...new Set(autores.map((a) => a.name))]}
        total={posts.length}
      />

      <h2 className="animar-entrada mb-4 text-sm font-semibold uppercase tracking-widest text-marca-verde" style={{ "--i": 2 } as CSSProperties}>
        {hayFiltros ? "Resultados" : "Últimos posts"}
      </h2>

      {posts.length === 0 && (
        <div className="card animar-entrada text-center text-neutral-400" style={{ "--i": 3 } as CSSProperties}>
          {hayFiltros ? (
            <>
              No hay posts que coincidan con tu búsqueda.{" "}
              <Link href="/" className="link">Ver todos</Link>
            </>
          ) : (
            "Todavía no hay posts. ¡Escribe el primero!"
          )}
        </div>
      )}

      <div className="flex flex-col gap-5">
        {posts.map((p, i) => (
          <article
            key={p.id}
            className="card card-interactiva animar-entrada group"
            style={{ "--i": Math.min(i + 3, 12) } as CSSProperties}
          >
            {p.image && (
              <div className="imagen-cargando relative -mx-5 -mt-5 mb-4 aspect-[16/9] overflow-hidden bg-neutral-950">
                {/* eslint-disable-next-line @next/next/no-img-element -- se sirve tal cual para que los GIF sigan animados */}
                <img
                  src={urlImagen(p.image.id)}
                  alt=""
                  loading={i < 2 ? "eager" : "lazy"}
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                {/* Funde la imagen con la tarjeta */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-neutral-900/90 to-transparent" />
              </div>
            )}
            <Link
              href={`/posts/${p.id}`}
              className="text-xl font-semibold text-marca-crema transition-colors after:absolute after:inset-0 group-hover:text-marca-naranja"
            >
              {resaltar(p.title, filtros.q)}
            </Link>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-neutral-400">
              <span>
                Por{" "}
                <Link
                  href={`/usuarios/${p.author.id}`}
                  className="relative z-[1] font-medium text-neutral-200 hover:text-marca-verde hover:underline"
                >
                  {p.author.name}
                </Link>
              </span>
              <span aria-hidden>·</span>
              <span>{p.createdAt.toLocaleDateString("es-CO", { timeZone: "America/Bogota" })}</span>
              <span className="insignia">
                {p._count.comments}{" "}
                {p._count.comments === 1 ? "comentario" : "comentarios"}
              </span>
            </p>
            <p className="mt-3 line-clamp-3 text-neutral-300">
              {p.content.slice(0, 300)}
              {p.content.length > 300 ? "…" : ""}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
