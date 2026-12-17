"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function Registro() {
  const [error, setError] = useState("");
  const [correoEnviado, setCorreoEnviado] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const datos = new FormData(e.currentTarget);
    const email = String(datos.get("email"));

    const { error } = await authClient.signUp.email({
      name: String(datos.get("name")),
      email,
      password: String(datos.get("password")),
      callbackURL: `${window.location.origin}/`,
    });

    if (error) {
      setError(
        error.status === 429
          ? "Demasiados intentos. Inténtalo de nuevo más tarde."
          : error.message ?? "No se pudo crear la cuenta"
      );
      return;
    }

    setCorreoEnviado(email);
  }

  if (correoEnviado) {
    return (
      <main className="max-w-md mx-auto p-8">
        <h1 className="text-2xl font-bold mb-4">Revisa tu correo</h1>
        <p>
          Te enviamos un enlace de activación a <strong>{correoEnviado}</strong>.
          Ábrelo para terminar el registro.
        </p>
        <p className="text-gray-400 text-sm mt-3">
          Si no lo ves en unos minutos, mira también la carpeta de spam.
        </p>
        <Link href="/" className="underline text-sm mt-6 inline-block">
          Volver al inicio
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-md mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Crear cuenta</h1>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <input name="name" placeholder="Nombre" required
          className="border rounded p-2 bg-transparent" />
        <input name="email" type="email" placeholder="Correo" required
          className="border rounded p-2 bg-transparent" />
        <input name="password" type="password" placeholder="Contraseña (mín. 8 caracteres)"
          required minLength={8} className="border rounded p-2 bg-transparent" />
        <button className="bg-blue-600 text-white rounded p-2">Registrarme</button>
        {error && <p className="text-red-500 text-sm">{error}</p>}
      </form>
    </main>
  );
}