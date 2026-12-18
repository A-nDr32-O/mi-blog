"use client";

import { useRef } from "react";

/* eslint-disable @next/next/no-img-element -- las imágenes se sirven tal cual para que los GIF sigan animados */

// Imagen del post: se ve sobre un fondo difuminado de sí misma y, al hacer clic,
// se abre a pantalla completa (Esc o clic fuera para cerrar).
export default function VisorImagen({ src, alt }: { src: string; alt: string }) {
  const dialogo = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogo.current?.showModal()}
        className="group/visor relative mt-6 block w-full cursor-zoom-in overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 imagen-cargando"
        aria-label="Ver imagen a pantalla completa"
      >
        {/* Fondo: la misma imagen ampliada y difuminada rellena los huecos */}
        <img src={src} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl" />
        <img
          src={src}
          alt={alt}
          className="relative mx-auto max-h-[32rem] w-auto object-contain transition-transform duration-500 group-hover/visor:scale-[1.02]"
        />
        <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs text-neutral-200 opacity-0 backdrop-blur transition-opacity group-hover/visor:opacity-100">
          ⤢ Ampliar
        </span>
      </button>

      <dialog
        ref={dialogo}
        onClick={(e) => e.target === e.currentTarget && dialogo.current?.close()}
        className="visor-dialogo m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/85 backdrop:backdrop-blur-sm"
      >
        <img
          src={src}
          alt={alt}
          onClick={() => dialogo.current?.close()}
          className="max-h-[92vh] max-w-[94vw] cursor-zoom-out rounded-lg object-contain shadow-2xl"
        />
        <button
          type="button"
          onClick={() => dialogo.current?.close()}
          className="fixed right-4 top-4 rounded-full bg-black/60 px-3 py-1.5 text-sm text-neutral-200 hover:bg-black/80"
          aria-label="Cerrar"
        >
          ✕
        </button>
      </dialog>
    </>
  );
}
