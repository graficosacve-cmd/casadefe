import Link from "next/link";
import { CircleCheck, ChevronRight } from "lucide-react";
import { exigirLider } from "@/lib/sesion";
import { porAprobar } from "@/lib/consultas-tareas";
import { fechaCorta } from "@/lib/fechas";
import { nombreTarea } from "@/lib/tareas";
import { Aviso, EtiquetaFormato, Tarjeta } from "@/components/ui";
import { VistaEntrega } from "@/components/vista-entrega";
import { FormularioRevision } from "./formulario";

// Solo líderes: diseños esperando aprobación.
export default async function Aprobar({ searchParams }: PageProps<"/aprobar">) {
  const yo = await exigirLider();
  const { listo } = await searchParams;
  const lista = await porAprobar(yo.iglesia_id);

  return (
    <main className="mx-auto w-full max-w-md space-y-5 px-4 pt-6">
      <header>
        <h1 className="text-3xl text-vino">Por aprobar</h1>
        <p className="text-sm text-texto-suave">
          {lista.length === 0
            ? "No hay diseños esperando."
            : `${lista.length} ${lista.length === 1 ? "diseño espera" : "diseños esperan"} tu revisión.`}
        </p>
      </header>

      {listo === "aprobado" && (
        <Aviso tipo="ok">
          Diseño aprobado. Ya se puede publicar en Instagram.
        </Aviso>
      )}
      {listo === "cambios" && (
        <Aviso tipo="ok">
          Listo: se pidieron los cambios. La persona verá tu comentario.
        </Aviso>
      )}

      {lista.length === 0 && (
        <Tarjeta className="space-y-2 py-8 text-center">
          <CircleCheck
            size={36}
            strokeWidth={1.25}
            className="mx-auto text-dorado"
          />
          <p className="font-titulo text-2xl text-vino">Todo al día</p>
          <p className="text-sm text-texto-suave">
            Cuando alguien envíe un diseño, aparecerá aquí.
          </p>
        </Tarjeta>
      )}

      {lista.map(({ tarea: t, ultima, anterior }) => (
        <article
          key={t.id}
          className="space-y-4 rounded-tarjeta border border-borde bg-tarjeta p-4 shadow-suave"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {t.formato && <EtiquetaFormato formato={t.formato} />}
              {ultima.version > 1 && (
                <span className="text-xs font-semibold text-dorado">
                  Versión {ultima.version}
                </span>
              )}
            </div>
            <h2 className="text-2xl leading-tight">{nombreTarea(t)}</h2>
            <p className="text-xs text-texto-suave">
              Por{" "}
              <span className="font-semibold text-texto">
                {ultima.autor ?? "—"}
              </span>{" "}
              · {t.culto.titulo} {fechaCorta(t.culto.fecha)}
            </p>
          </div>

          {anterior?.revision?.decision === "cambios_pedidos" &&
            anterior.revision.comentario && (
              <p className="rounded-boton bg-pendiente-suave px-3 py-2 text-xs text-pendiente">
                En la versión {anterior.version} pediste: «
                {anterior.revision.comentario}»
              </p>
            )}

          {t.formato && <VistaEntrega entrega={ultima} formato={t.formato} />}

          <hr className="h-px border-0 bg-dorado-linea/50" />

          <FormularioRevision
            tareaId={t.id}
            entregaId={ultima.id}
            autor={ultima.autor ?? "quien lo hizo"}
          />

          <Link
            href={`/tareas/${t.id}`}
            className="flex min-h-11 items-center justify-center gap-1 text-sm font-semibold text-vino"
          >
            Ver la tarea y versiones anteriores{" "}
            <ChevronRight size={16} strokeWidth={1.75} />
          </Link>
        </article>
      ))}
    </main>
  );
}
