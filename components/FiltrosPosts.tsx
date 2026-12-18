import Link from "next/link";
import type { CSSProperties } from "react";

export type Filtros = { q: string; autor: string; desde: string; hasta: string };

const ETIQUETAS: Record<keyof Filtros, string> = {
  q: "Título",
  autor: "Autor",
  desde: "Desde",
  hasta: "Hasta",
};

function urlSin(filtros: Filtros, quitar: keyof Filtros) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(filtros)) {
    if (v && k !== quitar) params.set(k, v);
  }
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

function formatoFecha(iso: string) {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

export default function FiltrosPosts({
  filtros,
  autores,
  total,
}: {
  filtros: Filtros;
  autores: string[];
  total: number;
}) {
  const activos = (Object.keys(filtros) as (keyof Filtros)[]).filter((k) => filtros[k]);

  return (
    <section className="animar-entrada mb-6" style={{ "--i": 1 } as CSSProperties}>
      <form action="/" method="get" role="search" className="card grid gap-3 !p-4 sm:grid-cols-[1fr_1fr_auto_auto_auto] sm:items-end">
        <label className="flex flex-col gap-1 text-xs text-neutral-400">
          Título
          <input
            name="q"
            type="search"
            defaultValue={filtros.q}
            maxLength={100}
            placeholder="Buscar por título…"
            className="input"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs text-neutral-400">
          Autor
          <input
            name="autor"
            type="search"
            list="lista-autores"
            defaultValue={filtros.autor}
            maxLength={50}
            placeholder="Nombre del autor…"
            className="input"
          />
          <datalist id="lista-autores">
            {autores.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </label>

        <label className="flex flex-col gap-1 text-xs text-neutral-400">
          Desde
          <input name="desde" type="date" defaultValue={filtros.desde} className="input [color-scheme:dark]" />
        </label>

        <label className="flex flex-col gap-1 text-xs text-neutral-400">
          Hasta
          <input name="hasta" type="date" defaultValue={filtros.hasta} className="input [color-scheme:dark]" />
        </label>

        <button className="btn">Filtrar</button>
      </form>

      {activos.length > 0 && (
        <div className="animar-entrada mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-neutral-400">
            {total} {total === 1 ? "resultado" : "resultados"}
          </span>
          {activos.map((k) => (
            <Link
              key={k}
              href={urlSin(filtros, k)}
              className="insignia transition-colors hover:bg-marca-naranja/15 hover:text-marca-naranja"
              title="Quitar este filtro"
            >
              {ETIQUETAS[k]}: {k === "desde" || k === "hasta" ? formatoFecha(filtros[k]) : filtros[k]}
              <span aria-hidden>✕</span>
            </Link>
          ))}
          <Link href="/" className="link ml-1 text-xs">
            Limpiar filtros
          </Link>
        </div>
      )}
    </section>
  );
}
