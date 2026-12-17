import Link from "next/link";
import prisma from "@/lib/prisma";
import { getUsuario } from "@/lib/session";
import AuthBar from "@/components/AuthBar";

export const dynamic = "force-dynamic";

export default async function Home() {
  const usuario = await getUsuario();

  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    include: { author: { select: { name: true } } },
  });

  return (
    <main className="max-w-2xl mx-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Mi Blog</h1>
        <AuthBar esAdmin={usuario?.esAdmin ?? false} />
      </div>

      {posts.length === 0 && (
        <p className="text-gray-400">Todavía no hay posts. ¡Escribe el primero!</p>
      )}

      {posts.map((p) => (
        <article key={p.id} className="border border-gray-700 rounded p-4 mb-3">
          <Link href={`/posts/${p.id}`} className="text-xl font-semibold hover:underline">
            {p.title}
          </Link>
          <p className="text-sm text-gray-400">
            Por {p.author.name} · {p.createdAt.toLocaleDateString("es-CO")}
          </p>
          <p className="mt-2 text-gray-300">
            {p.content.slice(0, 200)}
            {p.content.length > 200 ? "…" : ""}
          </p>
        </article>
      ))}
    </main>
  );
}