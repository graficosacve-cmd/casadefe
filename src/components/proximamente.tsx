// Pantalla para secciones que llegarán más adelante.
import type { LucideIcon } from "lucide-react";
import { LineaDorada } from "@/components/ui";

export function Proximamente({
  titulo,
  icono: Icono,
  texto = "Esta sección llegará en la siguiente etapa de la app.",
}: {
  titulo: string;
  icono: LucideIcon;
  texto?: string;
}) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-dorado-suave text-dorado">
        <Icono size={28} strokeWidth={1.5} aria-hidden />
      </span>
      <h1 className="text-3xl text-vino">{titulo}</h1>
      <LineaDorada className="w-24" />
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-dorado">
        Próximamente
      </p>
      <p className="max-w-64 text-sm text-texto-suave">{texto}</p>
    </main>
  );
}
