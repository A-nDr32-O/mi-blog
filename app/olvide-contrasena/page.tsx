"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function OlvideContrasena() {
  const [enviado, setEnviado] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);

    await authClient.requestPasswordReset({
      email: String(datos.get("email")),
      redirectTo: `${window.location.origin}/restablecer-contrasena`,
    });

    // Mismo mensaje exista o no la cuenta: no revelamos qué correos están registrados
    setEnviado(true);
  }

  return (
    <main className="max-w-md mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Recuperar contraseña</h1>

      {enviado ? (
        <p>
          Si ese correo tiene una cuenta, te enviamos un enlace para elegir una
          nueva contraseña. Revisa también la carpeta de spam.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <input name="email" type="email" placeholder="Tu correo" required
            className="border rounded p-2 bg-transparent" />
          <button className="bg-blue-600 text-white rounded p-2">Enviar enlace</button>
        </form>
      )}

      <Link href="/login" className="text-sm underline mt-4 inline-block">
        Volver a iniciar sesión
      </Link>
    </main>
  );
}