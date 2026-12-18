"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import BotonVolver from "@/components/BotonVolver";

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
      callbackURL: `${window.location.origin}/`,
    });

    if (error) {
      if (error.status === 429) {
        setError("Demasiados intentos. Espera un minuto e inténtalo de nuevo.");
      } else if (error.code === "USER_BANNED") {
        setError("Tu cuenta está bloqueada por incumplir las normas del blog.");
      } else if (error.status === 403) {
        setError(
          "Debes verificar tu correo antes de entrar. Te enviamos un nuevo enlace: revisa tu bandeja y el spam."
        );
      } else {
        setError("Correo o contraseña incorrectos");
      }
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="panel card animar-entrada sm:p-8">
      <BotonVolver className="mb-4" />
      <h1 className="mb-5 text-2xl font-bold text-marca-crema">Iniciar sesión</h1>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <input name="email" type="email" placeholder="Correo" required
          className="input" />
        <input name="password" type="password" placeholder="Contraseña" required
          className="input" />
        <button className="btn">Entrar</button>
        <Link href="/olvide-contrasena" className="link text-sm">
          Olvidé mi contraseña
        </Link>
        {error && <p className="text-red-500 text-sm">{error}</p>}
      </form>
    </main>
  );
}