import { notFound } from "next/navigation";
import { exigirUsuario } from "@/lib/sesion";
import { unaTarea } from "@/lib/consultas-tareas";
import { fechaHora, fechaLarga } from "@/lib/fechas";
import { db } from "@/lib/supabase";
import { CircleCheck, ExternalLink } from "lucide-react";
import { BotonDeshacer, FormularioCompletar } from "../completar";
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

      {!terminada && (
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

      {t.categoria === "redes" ? (
        <Tarjeta className="text-center text-sm text-texto-suave">
          En construcción: aquí podrás entregar tu diseño (parte 11).
        </Tarjeta>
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
