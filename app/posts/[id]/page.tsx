import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { getUsuario } from "@/lib/session";
import { borrarPost, denunciarPost } from "@/app/actions";

export const dynamic = "force-dynamic";

const MENSAJES: Record<string, string> = {
  ok: "Gracias, recibimos tu denuncia.",
  invalida: "Escribe un motivo de entre 3 y 300 caracteres.",
  limite: "Llegaste al máximo de denuncias de hoy.",
};

export default async function VerPost({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ denuncia?: string }>;
}) {
  const { id } = await params;
  const { denuncia } = await searchParams;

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

      {denuncia && MENSAJES[denuncia] && (
        <p className="mt-6 text-sm text-gray-300">{MENSAJES[denuncia]}</p>
      )}

      {usuario && !esDueno && (
        <details className="mt-8 text-sm">
          <summary className="cursor-pointer text-gray-400">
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
              className="border rounded p-2 bg-transparent"
            />
            <button className="bg-red-600 text-white rounded p-2">
              Enviar denuncia
            </button>
          </form>
        </details>
      )}
    </main>
  );
}