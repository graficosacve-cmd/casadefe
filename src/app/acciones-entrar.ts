"use server";
// Acciones del servidor para entrar y salir de la app.
import { redirect } from "next/navigation";
import { db, idIglesia } from "@/lib/supabase";
import { cerrarSesion, iniciarSesion } from "@/lib/sesion";

export type ResultadoEntrar =
  | { error: "pin_incorrecto"; intentosRestantes: number }
  | { error: "bloqueado"; bloqueadoHasta: string }
  | { error: "no_existe" | "datos_invalidos" | "fallo" };

// Quita tildes y mayúsculas para comparar: "maria" encuentra "María".
function normalizar(t: string) {
  return t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Devuelve hasta 5 nombres activos que empiezan como lo escrito (en cualquier palabra). */
export async function buscarNombres(
  texto: string,
): Promise<{ id: string; nombre: string }[]> {
  if (typeof texto !== "string") return [];
  const q = normalizar(texto).slice(0, 40);
  if (q.length < 2) return [];

  const { data } = await db()
    .from("usuarios")
    .select("id, nombre")
    .eq("iglesia_id", await idIglesia())
    .eq("activo", true)
    .order("nombre");

  return (data ?? [])
    .filter((p) => {
      const nombre = normalizar(p.nombre);
      return (
        nombre.startsWith(q) ||
        nombre.split(/\s+/).some((palabra) => palabra.startsWith(q))
      );
    })
    .slice(0, 5);
}

export async function entrar(
  usuarioId: string,
  pin: string,
): Promise<ResultadoEntrar> {
  if (
    typeof usuarioId !== "string" ||
    !/^[0-9a-f-]{36}$/i.test(usuarioId) ||
    !/^\d{4}$/.test(pin)
  ) {
    return { error: "datos_invalidos" };
  }

  const { data, error } = await db().rpc("entrar", {
    p_usuario: usuarioId,
    p_pin: pin,
  });
  if (error || !data) {
    console.error("Error al entrar:", error?.message);
    return { error: "fallo" };
  }

  if (data.ok) {
    await iniciarSesion(data.id, data.iglesia_id);
    redirect("/inicio");
  }
  if (data.motivo === "pin_incorrecto")
    return {
      error: "pin_incorrecto",
      intentosRestantes: data.intentos_restantes,
    };
  if (data.motivo === "bloqueado")
    return { error: "bloqueado", bloqueadoHasta: data.bloqueado_hasta };
  return { error: "no_existe" };
}

export async function salir() {
  await cerrarSesion();
  redirect("/");
}
