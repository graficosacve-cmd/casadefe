"use server";
// El líder aprueba un diseño o pide cambios. Solo líderes; todo se revisa aquí.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirLider } from "@/lib/sesion";
import { db } from "@/lib/supabase";
import { after } from "next/server";
import { avisar } from "@/lib/avisos";
import { nombreTarea } from "@/lib/tareas";

export type EstadoRevision = { error?: string } | null;

const texto = (v: FormDataEntryValue | null, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";
const esUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

export async function revisarDiseno(
  _: EstadoRevision,
  form: FormData,
): Promise<EstadoRevision> {
  const yo = await exigirLider();
  const tareaId = texto(form.get("tarea"), 36);
  const entregaId = texto(form.get("entrega"), 36);
  const decision = form.get("decision");
  const comentario = texto(form.get("comentario"), 1000);

  if (!esUuid(tareaId) || !esUuid(entregaId))
    return { error: "Datos no válidos." };
  if (decision !== "aprobada" && decision !== "cambios_pedidos")
    return { error: "Elige «Aprobar» o «Pedir cambios»." };
  if (decision === "cambios_pedidos" && comentario.length < 3)
    return {
      error:
        "Escribe qué hay que cambiar, para que la persona sepa qué corregir.",
    };

  // La tarea debe ser de mi iglesia y estar esperando revisión
  const { data: tarea } = await db()
    .from("tareas")
    .select("id, estado, titulo, tipo, formato")
    .eq("id", tareaId)
    .eq("iglesia_id", yo.iglesia_id)
    .maybeSingle();
  if (!tarea) return { error: "No se encontró esta tarea." };
  if (tarea.estado !== "en_revision")
    return { error: "Este diseño ya fue revisado. Recarga la página." };

  // Y la entrega debe ser la versión más nueva de esa tarea
  const { data: ultima } = await db()
    .from("entregas")
    .select("id, usuario_id")
    .eq("tarea_id", tareaId)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!ultima || ultima.id !== entregaId)
    return { error: "Llegó una versión más nueva. Recarga la página." };

  // Primero cambia el estado (solo si sigue en revisión: si dos líderes
  // revisan a la vez, gana el primero) y luego se guarda la revisión.
  const { data: cambiada, error } = await db()
    .from("tareas")
    .update(
      decision === "aprobada"
        ? {
            estado: "aprobada",
            completada_por: ultima.usuario_id,
            completada_en: new Date().toISOString(),
          }
        : {
            estado: "cambios_pedidos",
            completada_por: null,
            completada_en: null,
          },
    )
    .eq("id", tareaId)
    .eq("estado", "en_revision")
    .select("id");
  if (error) {
    console.error("revisarDiseno:", error.message);
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }
  if (!cambiada?.length) return { error: "Otro líder acaba de revisarlo." };

  const { error: e2 } = await db()
    .from("revisiones")
    .insert({
      iglesia_id: yo.iglesia_id,
      entrega_id: entregaId,
      revisor_id: yo.id,
      decision,
      comentario: comentario || null,
    });
  if (e2) {
    await db()
      .from("tareas")
      .update({
        estado: "en_revision",
        completada_por: null,
        completada_en: null,
      })
      .eq("id", tareaId);
    console.error("revisarDiseno (revisión):", e2.message);
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }

  const autor = ultima.usuario_id;
  if (autor && autor !== yo.id) {
    const nombre = nombreTarea(tarea);
    after(() =>
      avisar([autor], {
        titulo: "Casa de Fe",
        cuerpo:
          decision === "aprobada"
            ? `Tu diseño fue aprobado: ${nombre}.`
            : `El líder pidió cambios en tu diseño: ${nombre}.`,
        url: `/tareas/${tareaId}`,
      }),
    );
  }

  revalidatePath("/", "layout");
  redirect(
    `/aprobar?listo=${decision === "aprobada" ? "aprobado" : "cambios"}`,
  );
}
