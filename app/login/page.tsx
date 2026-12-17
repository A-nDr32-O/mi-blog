"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const datos = new FormData(e.currentTarget);

    const { error } = await authClient.signIn.email({
      email: String(datos.get("email")),
      password: String(datos.get("password")),
    });

    if (error) {
      setError(
        error.status === 429
          ? "Demasiados intentos. Espera un minuto e inténtalo de nuevo."
          : "Correo o contraseña incorrectos"
      );
      return;
    }

    router.push("/");
    router.refresh();
  }
  
  return (
    <main className="max-w-md mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Iniciar sesión</h1>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <input name="email" type="email" placeholder="Correo" required
          className="border rounded p-2 bg-transparent" />
        <input name="password" type="password" placeholder="Contraseña" required
          className="border rounded p-2 bg-transparent" />
        <button className="bg-blue-600 text-white rounded p-2">Entrar</button>
        <Link href="/olvide-contrasena" className="text-sm underline mt-4 inline-block">
          Olvidé mi contraseña
        </Link>
        {error && <p className="text-red-500 text-sm">{error}</p>}
      </form>
    </main>
  );
}