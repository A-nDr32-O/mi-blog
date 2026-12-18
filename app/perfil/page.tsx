import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getUsuario } from "@/lib/session";
import { actualizarPerfil } from "@/app/actions";
import BotonVolver from "@/components/BotonVolver";

export const dynamic = "force-dynamic";

export default async function EditarPerfil({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const yo = await getUsuario();
  if (!yo) redirect("/login");

  const { error } = await searchParams;
  const datos = await prisma.user.findUnique({
    where: { id: yo.id },
    select: { name: true, bio: true },
  });

  return (
    <main className="animar-entrada mx-auto max-w-md px-4 py-8">
      <BotonVolver href={`/usuarios/${yo.id}`} texto="Volver a mi perfil" className="mb-4" />
      <h1 className="mb-4 text-2xl font-bold text-marca-crema">Editar perfil</h1>

      {error === "invalido" && (
        <p className="mb-3 text-sm text-red-400">
          El nombre debe tener entre 2 y 50 caracteres y la bio hasta 300.
        </p>
      )}

      <form action={actualizarPerfil} className="flex flex-col gap-3">
        <label className="text-sm text-neutral-400">
          Nombre
          <input name="name" defaultValue={datos?.name ?? ""} required
            minLength={2} maxLength={50} className="input mt-1" />
        </label>
        <label className="text-sm text-neutral-400">
          Sobre ti
          <textarea name="bio" defaultValue={datos?.bio ?? ""} rows={4}
            maxLength={300} placeholder="Cuéntanos algo sobre ti..."
            className="input mt-1" />
        </label>
        <button className="btn self-start">Guardar</button>
      </form>
    </main>
  );
}