import { notFound } from "next/navigation";
import { exigirUsuario } from "@/lib/sesion";
import { entregasDe, unaTarea } from "@/lib/consultas-tareas";
import { fechaHora, fechaLarga } from "@/lib/fechas";
import { db } from "@/lib/supabase";
import {
  CircleCheck,
  ExternalLink,
  Hourglass,
  MessageSquareWarning,
} from "lucide-react";
import { BotonDeshacer, FormularioCompletar } from "../completar";
import { FormularioEntrega } from "../formulario-entrega";
import { VistaEntrega } from "@/components/vista-entrega";
import { BotonWhatsApp } from "@/components/whatsapp";
import { enlaceWhatsApp, urlApp } from "@/lib/url";
import type { Formato } from "@/lib/formatos";
import type { EstadoTarea } from "@/lib/tareas";
import { FORMATOS } from "@/lib/formatos";
import {
  ESTADOS,
  estaTerminada,
  MOMENTOS,
  nombreTarea,
  paraTerminar,
  type TipoServicio,
} from "@/lib/tareas";
import { Encabezado } from "@/components/encabezado";
import {
  Etiqueta,
  EtiquetaFormato,
  LineaDorada,
  Tarjeta,
} from "@/components/ui";

// Detalle de una tarea. Solo la ve quien la tiene asignada, todo el equipo
// si es "para todos", o un líder. Aquí también se completa.
export default async function DetalleTarea({
  params,
}: PageProps<"/tareas/[id]">) {
  const yo = await exigirUsuario();
  const { id } = await params;
  const t = await unaTarea(yo, id);
  if (!t) notFound();

  const estado = ESTADOS[t.estado];
  const terminada = estaTerminada(t.estado);

  // Las notas de la prédica (última versión), si ya se enviaron.
  let notas: string | null = null;
  if (t.tipo === "anotaciones" && terminada) {
    const { data } = await db()
      .from("entregas")
      .select("notas_texto")
      .eq("tarea_id", t.id)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    notas = data?.notas_texto ?? null;
  }
  const whatsapp = enlaceWhatsApp(
    `Casa de Fe · ${nombreTarea(t)}\n${MOMENTOS[t.momento].nombre} · ${fechaLarga(t.culto.fecha)}\n${await urlApp()}/tareas/${t.id}`,
  );
  const puedeDeshacer = t.completadaPorId === yo.id || yo.rol === "lider";

  return (
    <main className="mx-auto w-full max-w-md space-y-5 px-4 pt-6">
      <Encabezado
        titulo={nombreTarea(t)}
        volver="/tareas"
        textoVolver="Tareas"
      />

      <div className="flex flex-wrap gap-1.5">
        {t.mia ? (
          <Etiqueta tono="vino">Para ti</Etiqueta>
        ) : (
          <Etiqueta tono="dorado">Todo el equipo</Etiqueta>
        )}
        {t.formato && <EtiquetaFormato formato={t.formato} />}
        <Etiqueta tono={estado.tono}>{estado.nombre}</Etiqueta>
      </div>

      <Tarjeta>
        <dl className="space-y-2.5 text-sm">
          <Dato nombre="Culto">
            {fechaLarga(t.culto.fecha)} · {t.culto.titulo}
          </Dato>
          <Dato nombre="Cuándo">{MOMENTOS[t.momento].nombre}</Dato>
          <Dato nombre="Para">
            {t.para_todos
              ? "Todo el equipo"
              : t.asignados.map((a) => a.nombre).join(", ")}
          </Dato>
          <Dato nombre="Asignada por">{t.asignadaPor ?? "—"}</Dato>
          {terminada && t.completadaPor && (
            <Dato nombre="Terminada por">
              <span className="font-semibold text-hecho">
                {t.completadaPor}
              </span>
            </Dato>
          )}
        </dl>
      </Tarjeta>

      {t.formato && (
        <p className="rounded-boton bg-dorado-suave px-3 py-2.5 text-xs">
          <span className="font-semibold">
            {FORMATOS[t.formato].nombre} · {FORMATOS[t.formato].medida} (
            {FORMATOS[t.formato].proporcion})
          </span>{" "}
          · {FORMATOS[t.formato].consejo}
        </p>
      )}

      {t.nota && (
        <section className="space-y-1">
          <h2 className="text-sm font-semibold">Nota del líder</h2>
          <p className="whitespace-pre-line border-l-2 border-dorado-linea pl-3 text-sm text-texto-suave">
            {t.nota}
          </p>
        </section>
      )}

      <LineaDorada />

      {!terminada && t.estado !== "en_revision" && (
        <p className="text-sm">
          <span className="font-semibold text-dorado">
            Para terminarla debe:{" "}
          </span>
          {paraTerminar(
            t.categoria,
            t.categoria === "servicio" ? (t.tipo as TipoServicio) : null,
            t.formato,
          )}
        </p>
      )}

      {t.categoria === "redes" && t.formato ? (
        <SeccionRedes
          tareaId={t.id}
          formato={t.formato}
          estado={t.estado}
          puedeEntregar={t.mia || t.para_todos}
        />
      ) : terminada ? (
        <section className="space-y-3">
          <div className="space-y-3 rounded-tarjeta border border-hecho/30 bg-hecho-suave p-4">
            <p className="flex items-center gap-2 font-semibold text-hecho">
              <CircleCheck size={20} strokeWidth={1.75} />
              Hecha{t.completadaPor ? ` por ${t.completadaPor}` : ""}
            </p>
            {t.completada_en && (
              <p className="text-xs text-texto-suave">
                {fechaHora(t.completada_en)}
              </p>
            )}
            {t.enlace && (
              <a
                href={t.enlace}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center justify-center gap-2 rounded-boton border border-hecho/30 bg-tarjeta px-4 text-sm font-semibold text-hecho"
              >
                <ExternalLink size={16} strokeWidth={1.75} />
                Abrir {t.tipo === "fotos" ? "las fotos" : "el video"}
              </a>
            )}
          </div>
          {notas && (
            <Tarjeta className="space-y-2">
              <h2 className="text-sm font-semibold">Notas de la prédica</h2>
              <p className="text-sm leading-relaxed whitespace-pre-line">
                {notas}
              </p>
            </Tarjeta>
          )}
          {puedeDeshacer && <BotonDeshacer id={t.id} />}
        </section>
      ) : (
        <FormularioCompletar id={t.id} tipo={t.tipo} enlaceInicial={t.enlace} />
      )}

      <BotonWhatsApp enlace={whatsapp} />
    </main>
  );
}

function Dato({
  nombre,
  children,
}: {
  nombre: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <dt className="w-28 shrink-0 text-texto-suave">{nombre}</dt>
      <dd className="flex-1 font-medium">{children}</dd>
    </div>
  );
}

/** Parte de redes: última versión, observaciones del líder, formulario e historial. */
async function SeccionRedes({
  tareaId,
  formato,
  estado,
  puedeEntregar,
}: {
  tareaId: string;
  formato: Formato;
  estado: EstadoTarea;
  puedeEntregar: boolean;
}) {
  const entregas = await entregasDe(tareaId);
  const [ultima, ...anteriores] = entregas;
  const puedeSubir =
    puedeEntregar && (estado === "pendiente" || estado === "cambios_pedidos");

  return (
    <section className="space-y-5">
      {estado === "cambios_pedidos" && ultima?.revision && (
        <div className="space-y-1.5 rounded-tarjeta border border-pendiente/25 bg-pendiente-suave p-4">
          <p className="flex items-center gap-2 font-semibold text-pendiente">
            <MessageSquareWarning size={20} strokeWidth={1.75} />
            {ultima.revision.revisor ?? "El líder"} pidió cambios
          </p>
          {ultima.revision.comentario && (
            <p className="text-sm whitespace-pre-line text-texto">
              «{ultima.revision.comentario}»
            </p>
          )}
        </div>
      )}
      {estado === "en_revision" && (
        <p className="flex items-center gap-2 rounded-tarjeta border border-dorado-linea/40 bg-dorado-suave p-4 text-sm font-semibold text-carrusel">
          <Hourglass size={20} strokeWidth={1.75} />
          Enviado. Esperando la aprobación del líder.
        </p>
      )}
      {estado === "aprobada" && (
        <div className="space-y-1 rounded-tarjeta border border-hecho/30 bg-hecho-suave p-4">
          <p className="flex items-center gap-2 font-semibold text-hecho">
            <CircleCheck size={20} strokeWidth={1.75} />
            Diseño aprobado
            {ultima?.revision?.revisor ? ` por ${ultima.revision.revisor}` : ""}
          </p>
          {ultima?.revision?.comentario && (
            <p className="text-sm whitespace-pre-line">
              «{ultima.revision.comentario}»
            </p>
          )}
          <p className="text-xs text-texto-suave">
            Ya se puede publicar en Instagram.
          </p>
        </div>
      )}

      {ultima && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">
            {estado === "cambios_pedidos" ? "Versión revisada" : "Tu entrega"}
          </h2>
          <VistaEntrega entrega={ultima} formato={formato} />
        </div>
      )}

      {puedeSubir && (
        <>
          <LineaDorada />
          <FormularioEntrega
            id={tareaId}
            formato={formato}
            esNuevaVersion={!!ultima}
            captionInicial={ultima?.caption ?? ""}
            enlaceInicial={ultima?.enlace ?? ""}
          />
        </>
      )}

      {anteriores.length > 0 && (
        <details className="rounded-tarjeta border border-borde bg-tarjeta p-4">
          <summary className="cursor-pointer text-sm font-semibold text-vino">
            Versiones anteriores ({anteriores.length})
          </summary>
          <div className="mt-4 space-y-6">
            {anteriores.map((e) => (
              <div key={e.id} className="space-y-2">
                <VistaEntrega entrega={e} formato={formato} compacta />
                {e.revision && (
                  <p className="text-xs">
                    <span
                      className={`font-semibold ${e.revision.decision === "aprobada" ? "text-hecho" : "text-pendiente"}`}
                    >
                      {e.revision.decision === "aprobada"
                        ? "Aprobada"
                        : "Cambios pedidos"}
                    </span>
                    {e.revision.comentario && ` · «${e.revision.comentario}»`}
                  </p>
                )}
              </div>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}
