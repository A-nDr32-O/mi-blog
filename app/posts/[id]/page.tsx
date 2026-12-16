import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { getUsuario } from "@/lib/session";
import { borrarPost } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function VerPost({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const post = await prisma.post.findUnique({
    where: { id },
    include: { author: { select: { name: true } } },
  });
  if (!post) notFound();

  const usuario = await getUsuario();
  const esDueno = usuario?.id === post.authorId;
  const puedeBorrar = esDueno || usuario?.esAdmin;

  return (
    <main className="max-w-2xl mx-auto p-8">
      <Link href="/" className="text-sm underline">← Volver</Link>

      <h1 className="text-3xl font-bold mt-4">{post.title}</h1>
      <p className="text-sm text-gray-400 mt-1">
        Por {post.author.name} · {post.createdAt.toLocaleDateString("es-CO")}
      </p>

      <p className="mt-6 whitespace-pre-wrap">{post.content}</p>

      {puedeBorrar && (
        <div className="mt-8 flex gap-4">
          {esDueno && (
            <Link href={`/posts/${post.id}/editar`} className="underline">
              Editar
            </Link>
          )}
          <form action={borrarPost.bind(null, post.id)}>
            <button className="underline text-red-500">
              Borrar{!esDueno && " (moderador)"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}