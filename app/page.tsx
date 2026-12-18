import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import prisma from "@/lib/prisma";
import { urlImagen } from "@/lib/imagenes";

export const dynamic = "force-dynamic";

export default async function Home() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true } },
      _count: { select: { comments: true } },
      image: { select: { id: true } },
    },
  });

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <section className="animar-entrada mb-10 flex items-center gap-5">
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

      <h2 className="animar-entrada mb-4 text-sm font-semibold uppercase tracking-widest text-marca-verde" style={{ "--i": 1 } as CSSProperties}>
        Últimos posts
      </h2>

      {posts.length === 0 && (
        <div className="card animar-entrada text-neutral-400" style={{ "--i": 2 } as CSSProperties}>
          Todavía no hay posts. ¡Escribe el primero!
        </div>
      )}

      <div className="flex flex-col gap-4">
        {posts.map((p, i) => (
          <article
            key={p.id}
            className="card card-interactiva animar-entrada group"
            style={{ "--i": Math.min(i + 2, 12) } as CSSProperties}
          >
            {p.image && (
              <div className="-mx-5 -mt-5 mb-4 overflow-hidden border-b border-neutral-800">
                {/* eslint-disable-next-line @next/next/no-img-element -- se sirve tal cual para que los GIF sigan animados */}
                <img
                  src={urlImagen(p.image.id)}
                  alt=""
                  loading="lazy"
                  className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            )}
            <Link
              href={`/posts/${p.id}`}
              className="text-xl font-semibold text-marca-crema transition-colors after:absolute after:inset-0 group-hover:text-marca-naranja"
            >
              {p.title}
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
              <span>{p.createdAt.toLocaleDateString("es-CO")}</span>
              <span className="insignia">
                {p._count.comments}{" "}
                {p._count.comments === 1 ? "comentario" : "comentarios"}
              </span>
            </p>
            <p className="mt-3 text-neutral-300">
              {p.content.slice(0, 200)}
              {p.content.length > 200 ? "…" : ""}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
