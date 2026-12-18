import Link from "next/link";

export default function BotonVolver({
  href = "/",
  texto = "Volver",
  className = "",
}: {
  href?: string;
  texto?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-1 text-sm text-neutral-400 transition-colors hover:text-marca-verde ${className}`}
    >
      <span className="transition-transform group-hover:-translate-x-1" aria-hidden>←</span> {texto}
    </Link>
  );
}
