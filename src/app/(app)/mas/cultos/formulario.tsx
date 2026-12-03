"use client";
import { useActionState, useRef, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { Aviso, Boton, Campo, claseCampo } from "@/components/ui";
import { crearCulto } from "../acciones-lider";

const SUGERENCIAS = [
  "Culto de domingo",
  "Culto de oración",
  "Culto de jóvenes",
  "Vigilia",
];

export function FormularioCulto({
  proximoDomingo,
}: {
  proximoDomingo: string;
}) {
  const [estado, accion, enviando] = useActionState(crearCulto, null);
  const [titulo, setTitulo] = useState("Culto de domingo");
  const formulario = useRef<HTMLFormElement>(null);

  return (
    <form ref={formulario} action={accion} className="space-y-4">
      <Campo etiqueta="Fecha">
        <input
          type="date"
          name="fecha"
          required
          defaultValue={proximoDomingo}
          className={claseCampo}
        />
      </Campo>
      <Campo etiqueta="Título">
        <input
          name="titulo"
          required
          minLength={3}
          maxLength={80}
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          className={claseCampo}
        />
      </Campo>
      <div className="flex flex-wrap gap-2">
        {SUGERENCIAS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setTitulo(s)}
            className={`min-h-9 rounded-full border px-3 text-xs font-semibold ${
              titulo === s
                ? "border-vino bg-vino-suave text-vino"
                : "border-borde text-texto-suave"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      {estado?.ok && <Aviso tipo="ok">{estado.ok}</Aviso>}
      <Boton type="submit" anchoCompleto disabled={enviando}>
        <CalendarPlus size={18} strokeWidth={1.75} />{" "}
        {enviando ? "Creando…" : "Crear culto"}
      </Boton>
    </form>
  );
}
