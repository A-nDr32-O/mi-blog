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
      <main className="max-w-md mx-auto p-8">
        <h1 className="text-2xl font-bold mb-4">Enlace no válido</h1>
        <p className="text-gray-400">El enlace es incorrecto o ya venció.</p>
        <Link href="/olvide-contrasena" className="underline mt-4 inline-block">
          Pedir uno nuevo
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-md mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Nueva contraseña</h1>
      <FormRestablecer token={token} />
    </main>
  );
}