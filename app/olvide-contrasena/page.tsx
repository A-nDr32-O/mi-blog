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
    <main className="panel card animar-entrada sm:p-8">
      <h1 className="mb-5 text-2xl font-bold text-marca-crema">Recuperar contraseña</h1>

      {enviado ? (
        <p>
          Si ese correo tiene una cuenta, te enviamos un enlace para elegir una
          nueva contraseña. Revisa también la carpeta de spam.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <input name="email" type="email" placeholder="Tu correo" required
            className="input" />
          <button className="btn">Enviar enlace</button>
        </form>
      )}

      <Link href="/login" className="link text-sm mt-4 inline-block">
        Volver a iniciar sesión
      </Link>
    </main>
  );
}