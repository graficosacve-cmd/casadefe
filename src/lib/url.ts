// La dirección web de la app (por ejemplo https://casadefemedia.com), para los enlaces de WhatsApp.
import "server-only";
import { headers } from "next/headers";

export async function urlApp() {
  if (process.env.URL_APP) return process.env.URL_APP.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocolo =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  return `${protocolo}://${host}`;
}

/** Enlace para compartir un texto por WhatsApp (el teléfono elige a quién). */
export const enlaceWhatsApp = (texto: string) =>
  `https://wa.me/?text=${encodeURIComponent(texto)}`;
