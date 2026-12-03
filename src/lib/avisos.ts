// Enviar avisos (notificaciones Web Push) a los teléfonos. SOLO en el servidor.
// Si un aviso falla, la app sigue funcionando: los avisos nunca bloquean nada.
import "server-only";
import webpush from "web-push";
import { db } from "@/lib/supabase";

export type Aviso = { titulo: string; cuerpo: string; url: string };

let listo = false;
function configurar() {
  if (listo) return true;
  const publica = process.env.NEXT_PUBLIC_VAPID_PUBLICA;
  const privada = process.env.VAPID_PRIVADA;
  if (!publica || !privada) {
    console.warn("Avisos desactivados: faltan las llaves VAPID.");
    return false;
  }
  webpush.setVapidDetails(
    process.env.VAPID_CONTACTO || "https://casadefemedia.com",
    publica,
    privada,
  );
  listo = true;
  return true;
}

/** Envía el aviso a todos los teléfonos de estas personas. */
export async function avisar(usuarioIds: string[], aviso: Aviso) {
  const ids = [...new Set(usuarioIds)];
  if (ids.length === 0 || !configurar()) return;

  const { data: subs } = await db()
    .from("suscripciones_push")
    .select("id, endpoint, claves")
    .in("usuario_id", ids);
  if (!subs?.length) return;

  const mensaje = JSON.stringify(aviso);
  const vencidas: string[] = [];
  await Promise.allSettled(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: s.endpoint,
            keys: s.claves as { p256dh: string; auth: string },
          },
          mensaje,
          { TTL: 60 * 60 * 24, urgency: "normal" },
        );
      } catch (e) {
        const codigo = (e as { statusCode?: number }).statusCode;
        // 404/410: ese teléfono ya no acepta avisos (desinstaló la app, etc.)
        if (codigo === 404 || codigo === 410) vencidas.push(s.id);
        else console.error("Aviso no enviado:", codigo ?? (e as Error).message);
      }
    }),
  );
  if (vencidas.length)
    await db().from("suscripciones_push").delete().in("id", vencidas);
}

/** Todos los líderes activos de una iglesia. */
export async function lideresDe(iglesiaId: string, menos?: string) {
  const { data } = await db()
    .from("usuarios")
    .select("id")
    .eq("iglesia_id", iglesiaId)
    .eq("rol", "lider")
    .eq("activo", true);
  return (data ?? []).map((u) => u.id).filter((id) => id !== menos);
}

/** Todas las personas activas de una iglesia. */
export async function todosDe(iglesiaId: string, menos?: string) {
  const { data } = await db()
    .from("usuarios")
    .select("id")
    .eq("iglesia_id", iglesiaId)
    .eq("activo", true);
  return (data ?? []).map((u) => u.id).filter((id) => id !== menos);
}
