import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { editarPost } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function EditarPost({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const session = await getSession();
  if (!session) redirect("/login");

  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) notFound();
  if (post.authorId !== session.user.id) redirect(`/posts/${id}`);

  return (
    <main className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Editar post</h1>
      <form action={editarPost.bind(null, post.id)} className="flex flex-col gap-3">
        <input name="title" defaultValue={post.title} required maxLength={120}
          className="border rounded p-2 bg-transparent" />
        <textarea name="content" defaultValue={post.content} required
          maxLength={10000} rows={10}
          className="border rounded p-2 bg-transparent" />
        <button className="bg-blue-600 text-white rounded p-2">Guardar cambios</button>
      </form>
    </main>
  );
}