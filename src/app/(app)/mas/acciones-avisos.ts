"use server";
// Guardar o quitar la "suscripción" de avisos de este teléfono.
import { exigirUsuario } from "@/lib/sesion";
import { db } from "@/lib/supabase";
import { avisar } from "@/lib/avisos";

type Suscripcion = {
  endpoint?: unknown;
  keys?: { p256dh?: unknown; auth?: unknown };
};

function valida(s: Suscripcion) {
  if (typeof s?.endpoint !== "string" || s.endpoint.length > 1000) return null;
  try {
    if (new URL(s.endpoint).protocol !== "https:") return null;
  } catch {
    return null;
  }
  const { p256dh, auth } = s.keys ?? {};
  if (typeof p256dh !== "string" || typeof auth !== "string") return null;
  if (p256dh.length > 200 || auth.length > 100) return null;
  return { endpoint: s.endpoint, claves: { p256dh, auth } };
}

export async function guardarSuscripcion(s: Suscripcion) {
  const yo = await exigirUsuario();
  const v = valida(s);
  if (!v) return { ok: false };
  // Si el teléfono ya estaba guardado (por otra persona), pasa a ser de quien entró ahora.
  const { error } = await db()
    .from("suscripciones_push")
    .upsert(
      { iglesia_id: yo.iglesia_id, usuario_id: yo.id, ...v },
      { onConflict: "endpoint" },
    );
  if (error) console.error("guardarSuscripcion:", error.message);
  return { ok: !error };
}

export async function quitarSuscripcion(endpoint: string) {
  const yo = await exigirUsuario();
  if (typeof endpoint !== "string") return;
  await db()
    .from("suscripciones_push")
    .delete()
    .eq("endpoint", endpoint)
    .eq("usuario_id", yo.id);
}

export async function avisoDePrueba() {
  const yo = await exigirUsuario();
  await avisar([yo.id], {
    titulo: "Casa de Fe",
    cuerpo: `¡Hola, ${yo.nombre.split(" ")[0]}! Los avisos funcionan en este teléfono.`,
    url: "/inicio",
  });
}
