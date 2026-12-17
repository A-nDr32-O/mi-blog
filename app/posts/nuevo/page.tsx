import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { crearPost } from "@/app/actions";

export default async function NuevoPost({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { error } = await searchParams;

  return (
    <main className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Nuevo post</h1>

      {error === "limite" && (
        <p className="text-red-500 text-sm mb-3">
          Publicaste demasiados posts en poco tiempo. Intenta de nuevo más tarde.
        </p>
      )}

      <form action={crearPost} className="flex flex-col gap-3">
        <input name="title" placeholder="Título" required maxLength={120}
          className="border rounded p-2 bg-transparent" />
        <textarea name="content" placeholder="Escribe algo..." required
          maxLength={10000} rows={10}
          className="border rounded p-2 bg-transparent" />
        <button className="bg-blue-600 text-white rounded p-2">Publicar</button>
      </form>
    </main>
  );
}