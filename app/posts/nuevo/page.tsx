import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { crearPost } from "@/app/actions";
import { ERRORES_POST } from "@/lib/mensajes";
import SelectorImagen from "@/components/SelectorImagen";
import BotonEnviar from "@/components/BotonEnviar";

export default async function NuevoPost({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { error } = await searchParams;

  return (
    <main className="animar-entrada mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-5 text-2xl font-bold text-marca-crema">Nuevo post</h1>

      {error && ERRORES_POST[error] && (
        <p className="mb-3 text-sm text-red-400">{ERRORES_POST[error]}</p>
      )}

      <form action={crearPost} className="flex flex-col gap-3">
        <input name="title" placeholder="Título" required maxLength={120}
          className="input" />
        <textarea name="content" placeholder="Escribe algo..." required
          maxLength={10000} rows={10}
          className="input" />
        <SelectorImagen />
        <BotonEnviar texto="Publicar" textoEnviando="Publicando…" />
      </form>
    </main>
  );
}
