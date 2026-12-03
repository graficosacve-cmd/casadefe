"use server";
// Completar (o deshacer) tareas de servicio. Todo se revisa aquí, en el servidor.
import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/sesion";
import { db } from "@/lib/supabase";
import { unaTarea } from "@/lib/consultas-tareas";

export type EstadoCompletar = { error?: string; ok?: string } | null;

const texto = (v: FormDataEntryValue | null, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

/** Acepta solo enlaces web normales (https://…). Vacío = sin enlace. */
function enlaceValido(v: string): string | null | false {
  if (!v) return null;
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.toString() : false;
  } catch {
    return false;
  }
}

export async function completarTarea(
  _: EstadoCompletar,
  form: FormData,
): Promise<EstadoCompletar> {
  const yo = await exigirUsuario();
  const t = await unaTarea(yo, texto(form.get("id"), 36));
  if (!t) return { error: "No se encontró esta tarea." };
  if (t.categoria !== "servicio")
    return { error: "Esta tarea se entrega como diseño." };
  if (t.estado === "hecha")
    return {
      error: `Ya está hecha${t.completadaPor ? ` (la marcó ${t.completadaPor})` : ""}.`,
    };

  let enlace: string | null = null;
  let notas = "";
  if (t.tipo === "fotos" || t.tipo === "video") {
    const e = enlaceValido(texto(form.get("enlace"), 500));
    if (e === false)
      return {
        error:
          "El enlace no es válido. Cópialo completo desde Drive o Dropbox (empieza con https://).",
      };
    enlace = e;
  }
  if (t.tipo === "anotaciones") {
    notas = texto(form.get("notas"), 20000);
    if (notas.length < 10)
      return {
        error: "Escribe o pega las notas de la prédica antes de enviar.",
      };
  }

  // Solo se marca si sigue pendiente: si dos personas tocan a la vez, gana la primera.
  const { data: marcada, error } = await db()
    .from("tareas")
    .update({
      estado: "hecha",
      completada_por: yo.id,
      completada_en: new Date().toISOString(),
      ...(enlace !== null || t.tipo === "fotos" || t.tipo === "video"
        ? { enlace }
        : {}),
    })
    .eq("id", t.id)
    .eq("iglesia_id", yo.iglesia_id)
    .eq("estado", "pendiente")
    .select("id");
  if (error) {
    console.error("completarTarea:", error.message);
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }
  if (!marcada || marcada.length === 0)
    return { error: "Alguien ya la marcó como hecha." };

  // Las notas de la prédica se guardan como una entrega (con versiones).
  if (t.tipo === "anotaciones") {
    const { data: ultima } = await db()
      .from("entregas")
      .select("version")
      .eq("tarea_id", t.id)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { error: e2 } = await db()
      .from("entregas")
      .insert({
        iglesia_id: yo.iglesia_id,
        tarea_id: t.id,
        usuario_id: yo.id,
        version: (ultima?.version ?? 0) + 1,
        notas_texto: notas,
      });
    if (e2) {
      // Si no se pudieron guardar las notas, la tarea vuelve a pendiente.
      await db()
        .from("tareas")
        .update({
          estado: "pendiente",
          completada_por: null,
          completada_en: null,
        })
        .eq("id", t.id);
      console.error("completarTarea (notas):", e2.message);
      return { error: "No se pudieron guardar las notas. Intenta de nuevo." };
    }
  }

  revalidatePath("/", "layout");
  return { ok: "¡Listo! Tarea completada." };
}

/** Deshacer un "Hecho" tocado por error: quien la marcó, o un líder. */
export async function deshacerTarea(
  _: EstadoCompletar,
  form: FormData,
): Promise<EstadoCompletar> {
  const yo = await exigirUsuario();
  const id = texto(form.get("id"), 36);
  const t = await unaTarea(yo, id);
  if (!t || t.categoria !== "servicio" || t.estado !== "hecha")
    return { error: "Esta tarea no se puede deshacer." };

  const { data: fila } = await db()
    .from("tareas")
    .select("completada_por")
    .eq("id", t.id)
    .single();
  if (fila?.completada_por !== yo.id && yo.rol !== "lider")
    return { error: "Solo quien la marcó (o un líder) puede deshacerla." };

  const { error } = await db()
    .from("tareas")
    .update({ estado: "pendiente", completada_por: null, completada_en: null })
    .eq("id", t.id)
    .eq("iglesia_id", yo.iglesia_id);
  if (error) {
    console.error("deshacerTarea:", error.message);
    return { error: "No se pudo deshacer. Intenta de nuevo." };
  }
  revalidatePath("/", "layout");
  return { ok: "Listo: la tarea volvió a pendiente." };
}
