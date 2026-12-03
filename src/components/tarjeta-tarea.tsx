// Tarjeta de una tarea, igual en Inicio y en Tareas.
import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { Etiqueta, EtiquetaFormato } from "@/components/ui";
import type { Tarea } from "@/lib/consultas-tareas";
import { ESTADOS, estaTerminada, nombreTarea, textoBoton } from "@/lib/tareas";
import { BotonHechoRapido } from "@/app/(app)/tareas/completar";

// Estas se terminan con un solo toque, sin abrir la tarea.
const DE_UN_TOQUE = ["protocolo", "pantalla", "otra"];

export function TarjetaTarea({
  tarea: t,
  mostrarCulto,
}: {
  tarea: Tarea;
  mostrarCulto?: boolean;
}) {
  const terminada = estaTerminada(t.estado);
  const estado = ESTADOS[t.estado];
  const momento = t.momento === "antes" ? "Antes y durante" : "Después";

  return (
    <article className="space-y-3 rounded-tarjeta border border-borde bg-tarjeta p-4 shadow-suave">
      <div className="flex flex-wrap items-center gap-1.5">
        {t.mia ? (
          <Etiqueta tono="vino">Para ti</Etiqueta>
        ) : (
          <Etiqueta tono="dorado">Todo el equipo</Etiqueta>
        )}
        {t.formato && <EtiquetaFormato formato={t.formato} />}
        {t.estado !== "pendiente" && (
          <Etiqueta tono={estado.tono}>{estado.nombre}</Etiqueta>
        )}
      </div>

      <div className="space-y-0.5">
        <h3 className="text-xl leading-tight">{nombreTarea(t)}</h3>
        <p className="text-xs text-texto-suave">
          {mostrarCulto && (
            <>
              {momento} · {t.culto.titulo} ·{" "}
            </>
          )}
          {t.asignadaPor
            ? `Asignada por ${t.asignadaPor}`
            : "Asignada por el líder"}
        </p>
        {t.para_todos && terminada && t.completadaPor && (
          <p className="text-xs font-semibold text-hecho">
            La terminó {t.completadaPor}
          </p>
        )}
      </div>

      {t.nota && (
        <p className="line-clamp-2 border-l-2 border-dorado-linea pl-3 text-sm text-texto-suave">
          {t.nota}
        </p>
      )}

      {!terminada && DE_UN_TOQUE.includes(t.tipo) ? (
        <BotonHechoRapido id={t.id} />
      ) : (
        <Link
          href={`/tareas/${t.id}`}
          className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-boton px-4 text-[15px] font-semibold ${
            terminada
              ? "border border-hecho/30 bg-hecho-suave text-hecho"
              : t.estado === "en_revision"
                ? "border border-vino/40 text-vino"
                : "bg-vino text-white"
          }`}
        >
          {terminada && <Check size={18} strokeWidth={2} />}
          {textoBoton(t.tipo, t.estado)}
          {!terminada && (
            <ChevronRight size={16} strokeWidth={1.75} className="-mr-1" />
          )}
        </Link>
      )}
    </article>
  );
}
