import Link from "next/link";
import FormRestablecer from "./FormRestablecer";

export default async function RestablecerContrasena({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;

  if (!token || error) {
    return (
      <main className="panel card animar-entrada sm:p-8">
        <h1 className="mb-5 text-2xl font-bold text-marca-crema">Enlace no válido</h1>
        <p className="text-gray-400">El enlace es incorrecto o ya venció.</p>
        <Link href="/olvide-contrasena" className="link mt-4 inline-block">
          Pedir uno nuevo
        </Link>
      </main>
    );
  }

  return (
    <main className="panel card animar-entrada sm:p-8">
      <h1 className="mb-5 text-2xl font-bold text-marca-crema">Nueva contraseña</h1>
      <FormRestablecer token={token} />
    </main>
  );
}