import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { editarPost } from "@/app/actions";
import { urlImagen } from "@/lib/imagenes";
import { ERRORES_POST } from "@/lib/mensajes";
import SelectorImagen from "@/components/SelectorImagen";
import BotonEnviar from "@/components/BotonEnviar";

export const dynamic = "force-dynamic";

export default async function EditarPost({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const session = await getSession();
  if (!session) redirect("/login");

  const post = await prisma.post.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      content: true,
      authorId: true,
      image: { select: { id: true } },
    },
  });
  if (!post) notFound();
  if (post.authorId !== session.user.id) redirect(`/posts/${id}`);

  return (
    <main className="animar-entrada mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-5 text-2xl font-bold text-marca-crema">Editar post</h1>

      {error && ERRORES_POST[error] && (
        <p className="mb-3 text-sm text-red-400">{ERRORES_POST[error]}</p>
      )}

      <form action={editarPost.bind(null, post.id)} className="flex flex-col gap-3">
        <input name="title" defaultValue={post.title} required maxLength={120}
          className="input" />
        <textarea name="content" defaultValue={post.content} required
          maxLength={10000} rows={10}
          className="input" />
        <SelectorImagen imagenActual={post.image ? urlImagen(post.image.id) : null} />
        <BotonEnviar texto="Guardar cambios" textoEnviando="Guardando…" />
      </form>
    </main>
  );
}
