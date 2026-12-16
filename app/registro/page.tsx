"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function Registro() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const datos = new FormData(e.currentTarget);

    const { error } = await authClient.signUp.email({
      name: String(datos.get("name")),
      email: String(datos.get("email")),
      password: String(datos.get("password")),
    });

    if (error) {
      setError(error.message ?? "No se pudo crear la cuenta");
      return;
    }
    router.push("/");
    router.refresh();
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