import Link from "next/link";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true } },
      _count: { select: { comments: true } },
    },
  });

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Últimos posts</h1>

      {posts.length === 0 && (
        <div className="card text-neutral-400">
          Todavía no hay posts. ¡Escribe el primero!
        </div>
      )}

      <div className="flex flex-col gap-4">
        {posts.map((p) => (
          <article key={p.id} className="card transition-colors hover:border-neutral-700">
            <Link
              href={`/posts/${p.id}`}
              className="text-xl font-semibold hover:text-blue-400"
            >
              {p.title}
            </Link>
            <p className="mt-1 text-sm text-neutral-400">
              Por{" "}
              <Link href={`/usuarios/${p.author.id}`} className="hover:text-white hover:underline">
                {p.author.name}
              </Link>{" "}
              · {p.createdAt.toLocaleDateString("es-CO")} · {p._count.comments}{" "}
              {p._count.comments === 1 ? "comentario" : "comentarios"}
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