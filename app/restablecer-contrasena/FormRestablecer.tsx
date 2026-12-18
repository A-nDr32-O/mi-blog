"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function FormRestablecer({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const datos = new FormData(e.currentTarget);
    const password = String(datos.get("password"));

    if (password !== String(datos.get("confirmar"))) {
      setError("Las contraseñas no coinciden");
      return;
    }

    const { error } = await authClient.resetPassword({
      newPassword: password,
      token,
    });

    if (error) {
      setError("El enlace no es válido o ya venció. Pide uno nuevo.");
      return;
    }
    router.push("/login");
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <input name="password" type="password" placeholder="Nueva contraseña (mín. 8)"
        required minLength={8} className="input" />
      <input name="confirmar" type="password" placeholder="Repite la contraseña"
        required minLength={8} className="input" />
      <button className="btn">Guardar contraseña</button>
      {error && <p className="text-red-500 text-sm">{error}</p>}
    </form>
  );
}