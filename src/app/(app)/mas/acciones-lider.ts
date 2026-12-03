"use server";
// Acciones que SOLO puede hacer un líder. Cada una lo revisa en el servidor
// con exigirLider() y solo toca datos de su propia iglesia.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirLider } from "@/lib/sesion";
import { db } from "@/lib/supabase";

export type Estado = { error?: string; ok?: string } | null;

const ROLES = ["miembro", "lider"] as const;
const esPin = (v: unknown): v is string =>
  typeof v === "string" && /^\d{4}$/.test(v);
const texto = (v: FormDataEntryValue | null, max = 60) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

/** Busca a una persona de MI iglesia. Si no existe o es de otra iglesia, null. */
async function personaDeMiIglesia(iglesiaId: string, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db()
    .from("usuarios")
    .select("id, nombre, rol, activo")
    .eq("id", id)
    .eq("iglesia_id", iglesiaId)
    .maybeSingle();
  return data;
}

/** ¿Quedaría al menos un líder activo si esta persona deja de serlo? */
async function quedaOtroLider(iglesiaId: string, sinEsta: string) {
  const { count } = await db()
    .from("usuarios")
    .select("id", { count: "exact", head: true })
    .eq("iglesia_id", iglesiaId)
    .eq("rol", "lider")
    .eq("activo", true)
    .neq("id", sinEsta);
  return (count ?? 0) > 0;
}

/* ---------------- Equipo ---------------- */

export async function agregarPersona(
  _: Estado,
  form: FormData,
): Promise<Estado> {
  const yo = await exigirLider();
  const nombre = texto(form.get("nombre"));
  const area = texto(form.get("area"));
  const rol = form.get("rol");
  const pin = form.get("pin");

  if (nombre.length < 2)
    return { error: "Escribe el nombre (mínimo 2 letras)." };
  if (!ROLES.includes(rol as (typeof ROLES)[number]))
    return { error: "Elige si es miembro o líder." };
  if (!esPin(pin)) return { error: "El PIN debe tener exactamente 4 números." };

  const { error } = await db().rpc("crear_usuario", {
    p_iglesia: yo.iglesia_id,
    p_nombre: nombre,
    p_rol: rol,
    p_area: area,
    p_pin: pin,
  });
  if (error) {
    if (error.code === "23505")
      return {
        error: `Ya existe alguien llamado "${nombre}". Agrega su apellido para diferenciarlo.`,
      };
    console.error("agregarPersona:", error.message);
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }
  revalidatePath("/mas/equipo", "layout");
  redirect("/mas/equipo?ok=agregada");
}

export async function guardarDatos(_: Estado, form: FormData): Promise<Estado> {
  const yo = await exigirLider();
  const id = texto(form.get("id"), 36);
  const persona = await personaDeMiIglesia(yo.iglesia_id, id);
  if (!persona) return { error: "No se encontró a esta persona." };

  const nombre = texto(form.get("nombre"));
  const area = texto(form.get("area"));
  const rol = form.get("rol");
  if (nombre.length < 2)
    return { error: "Escribe el nombre (mínimo 2 letras)." };
  if (!ROLES.includes(rol as (typeof ROLES)[number]))
    return { error: "Elige si es miembro o líder." };
  if (
    persona.rol === "lider" &&
    rol === "miembro" &&
    !(await quedaOtroLider(yo.iglesia_id, id))
  ) {
    return {
      error:
        "Debe quedar al menos un líder activo. Nombra primero a otro líder.",
    };
  }

  const { error } = await db()
    .from("usuarios")
    .update({ nombre, area: area || null, rol })
    .eq("id", id)
    .eq("iglesia_id", yo.iglesia_id);
  if (error) {
    if (error.code === "23505")
      return { error: `Ya existe alguien llamado "${nombre}".` };
    console.error("guardarDatos:", error.message);
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }
  revalidatePath("/mas/equipo", "layout");
  // Si el líder se quitó a sí mismo el rol, ya no puede estar aquí.
  if (id === yo.id && rol === "miembro") redirect("/mas");
  return { ok: "Cambios guardados." };
}

export async function cambiarPin(_: Estado, form: FormData): Promise<Estado> {
  const yo = await exigirLider();
  const id = texto(form.get("id"), 36);
  const pin = form.get("pin");
  if (!(await personaDeMiIglesia(yo.iglesia_id, id)))
    return { error: "No se encontró a esta persona." };
  if (!esPin(pin)) return { error: "El PIN debe tener exactamente 4 números." };

  const { error } = await db().rpc("guardar_pin", {
    p_usuario: id,
    p_pin: pin,
  });
  if (error) {
    console.error("cambiarPin:", error.message);
    return { error: "No se pudo cambiar el PIN. Intenta de nuevo." };
  }
  return { ok: "PIN cambiado. Si estaba bloqueada, ya quedó desbloqueada." };
}

export async function cambiarActivo(
  _: Estado,
  form: FormData,
): Promise<Estado> {
  const yo = await exigirLider();
  const id = texto(form.get("id"), 36);
  const activar = form.get("activar") === "si";
  const persona = await personaDeMiIglesia(yo.iglesia_id, id);
  if (!persona) return { error: "No se encontró a esta persona." };
  if (!activar && id === yo.id)
    return { error: "No puedes desactivarte a ti mismo." };
  if (
    !activar &&
    persona.rol === "lider" &&
    !(await quedaOtroLider(yo.iglesia_id, id))
  ) {
    return { error: "Debe quedar al menos un líder activo." };
  }

  const { error } = await db()
    .from("usuarios")
    .update({ activo: activar, intentos_fallidos: 0, bloqueado_hasta: null })
    .eq("id", id)
    .eq("iglesia_id", yo.iglesia_id);
  if (error) {
    console.error("cambiarActivo:", error.message);
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }
  revalidatePath("/mas/equipo", "layout");
  return {
    ok: activar
      ? "Persona activada: ya puede entrar."
      : "Persona desactivada: ya no puede entrar.",
  };
}

/* ---------------- Cultos ---------------- */

export async function crearCulto(_: Estado, form: FormData): Promise<Estado> {
  const yo = await exigirLider();
  const fecha = texto(form.get("fecha"), 10);
  const titulo = texto(form.get("titulo"), 80);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || isNaN(Date.parse(fecha)))
    return { error: "Elige la fecha del culto." };
  if (titulo.length < 3) return { error: "Escribe el título del culto." };

  const { error } = await db()
    .from("cultos")
    .insert({ iglesia_id: yo.iglesia_id, fecha, titulo, creado_por: yo.id });
  if (error) {
    console.error("crearCulto:", error.message);
    return { error: "No se pudo crear el culto. Intenta de nuevo." };
  }
  revalidatePath("/mas/cultos");
  return { ok: `Culto "${titulo}" creado.` };
}
