import Link from "next/link";
import { ChevronLeft } from "lucide-react";

// Título de una pantalla interna, con botón para volver.
export function Encabezado({
  titulo,
  volver,
  textoVolver = "Volver",
}: {
  titulo: string;
  volver: string;
  textoVolver?: string;
}) {
  return (
    <header className="space-y-2">
      <Link
        href={volver}
        className="-ml-2 inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-vino"
      >
        <ChevronLeft size={18} strokeWidth={1.75} /> {textoVolver}
      </Link>
      <h1 className="text-3xl text-vino">{titulo}</h1>
    </header>
  );
}
