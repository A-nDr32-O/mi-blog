"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_BYTES_IMAGEN, TIPOS_IMAGEN } from "@/lib/imagenes";

const MB = MAX_BYTES_IMAGEN / 1024 / 1024;

export default function SelectorImagen({ imagenActual }: { imagenActual?: string | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");
  const [quitarActual, setQuitarActual] = useState(false);
  const [arrastrando, setArrastrando] = useState(false);

  // Liberar la URL temporal de la vista previa
  useEffect(() => {
    return () => {
      if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
    };
  }, [vistaPrevia]);

  function limpiarSeleccion() {
    if (input.current) input.current.value = "";
    setVistaPrevia(null);
    setNombre("");
  }

  function alCambiar(e: React.ChangeEvent<HTMLInputElement>) {
    setArrastrando(false);
    setError("");
    const archivo = e.target.files?.[0];
    if (!archivo) return limpiarSeleccion();

    if (!(TIPOS_IMAGEN as readonly string[]).includes(archivo.type)) {
      limpiarSeleccion();
      return setError("Solo se permiten imágenes PNG, JPG, GIF o WebP.");
    }
    if (archivo.size > MAX_BYTES_IMAGEN) {
      limpiarSeleccion();
      return setError(`La imagen pesa más de ${MB} MB.`);
    }

    setVistaPrevia(URL.createObjectURL(archivo));
    setNombre(archivo.name);
    setQuitarActual(false);
  }

  const mostrar = vistaPrevia ?? (imagenActual && !quitarActual ? imagenActual : null);

  return (
    <div className="flex flex-col gap-2">
      {quitarActual && <input type="hidden" name="quitarImagen" value="1" />}

      {mostrar && (
        <div className="animar-entrada group relative overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950/60">
          {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local (blob:) */}
          <img src={mostrar} alt="Vista previa" className="mx-auto max-h-80 w-auto object-contain" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 to-transparent p-3 text-xs">
            <span className="truncate text-neutral-200">{nombre || "Imagen actual"}</span>
            <button
              type="button"
              className="btn-danger shrink-0 bg-black/40 !py-1"
              onClick={() => (vistaPrevia ? limpiarSeleccion() : setQuitarActual(true))}
            >
              Quitar
            </button>
          </div>
        </div>
      )}

      {/* El input cubre toda la zona: así funciona hacer clic y arrastrar un archivo */}
      <label
        className={`relative flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center text-sm transition-colors ${
          arrastrando
            ? "border-marca-naranja bg-marca-naranja/10 text-marca-crema"
            : "border-neutral-700 text-neutral-400 hover:border-marca-verde hover:text-neutral-200"
        }`}
        onDragEnter={() => setArrastrando(true)}
        onDragLeave={() => setArrastrando(false)}
      >
        <input
          ref={input}
          type="file"
          name="imagen"
          accept={TIPOS_IMAGEN.join(",")}
          onChange={alCambiar}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
        <span className="text-2xl transition-transform group-hover:scale-110" aria-hidden>🖼️</span>
        <span>
          <span className="font-medium text-marca-verde">
            {mostrar ? "Cambiar imagen" : "Añade una imagen o GIF"}
          </span>{" "}
          o arrástrala aquí
        </span>
        <span className="text-xs text-neutral-500">PNG, JPG, GIF o WebP · máx. {MB} MB · opcional</span>
      </label>

      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
