"use client";

import { useFormStatus } from "react-dom";

export default function BotonEnviar({ texto, textoEnviando }: { texto: string; textoEnviando: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn self-start" disabled={pending} aria-busy={pending}>
      {pending && (
        <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
      )}
      {pending ? textoEnviando : texto}
    </button>
  );
}
