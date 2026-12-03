"use server";
// Acciones del servidor para entrar y salir de la app.
import { redirect } from "next/navigation";
import { db } from "@/lib/supabase";
import { cerrarSesion, iniciarSesion } from "@/lib/sesion";

export type ResultadoEntrar =
  | { error: "pin_incorrecto"; intentosRestantes: number }
  | { error: "bloqueado"; bloqueadoHasta: string }
  | { error: "no_existe" | "datos_invalidos" | "fallo" };

export async function entrar(usuarioId: string, pin: string): Promise<ResultadoEntrar> {
  if (typeof usuarioId !== "string" || !/^[0-9a-f-]{36}$/i.test(usuarioId) || !/^\d{4}$/.test(pin)) {
    return { error: "datos_invalidos" };
  }

  const { data, error } = await db().rpc("entrar", { p_usuario: usuarioId, p_pin: pin });
  if (error || !data) {
    console.error("Error al entrar:", error?.message);
    return { error: "fallo" };
  }

  if (data.ok) {
    await iniciarSesion(data.id, data.iglesia_id);
    redirect("/inicio");
  }
  if (data.motivo === "pin_incorrecto") return { error: "pin_incorrecto", intentosRestantes: data.intentos_restantes };
  if (data.motivo === "bloqueado") return { error: "bloqueado", bloqueadoHasta: data.bloqueado_hasta };
  return { error: "no_existe" };
}

export async function salir() {
  await cerrarSesion();
  redirect("/");
}
