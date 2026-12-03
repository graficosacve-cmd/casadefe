// La "sesión" es una cookie firmada que recuerda quién entró, por 30 días.
// Cada vez que se abre una página, el servidor vuelve a revisar en la base
// de datos que la persona exista, esté activa y qué rol tiene.
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/supabase";

const NOMBRE_COOKIE = "cdf_sesion";
const DURACION_SEGUNDOS = 60 * 60 * 24 * 30; // 30 días

export type Rol = "miembro" | "lider";

export type Usuario = {
  id: string;
  iglesia_id: string;
  nombre: string;
  rol: Rol;
  area: string | null;
};

function secreto() {
  const s = process.env.SESION_SECRETO;
  if (!s || s.length < 32)
    throw new Error("Falta SESION_SECRETO (mínimo 32 caracteres).");
  return new TextEncoder().encode(s);
}

export async function iniciarSesion(usuarioId: string, iglesiaId: string) {
  const token = await new SignJWT({ igl: iglesiaId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(usuarioId)
    .setIssuedAt()
    .setExpirationTime(`${DURACION_SEGUNDOS}s`)
    .sign(secreto());

  (await cookies()).set(NOMBRE_COOKIE, token, {
    httpOnly: true, // el código del navegador no puede leerla
    secure: process.env.NODE_ENV === "production", // solo por https al publicar
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_SEGUNDOS,
  });
}

export async function cerrarSesion() {
  (await cookies()).delete(NOMBRE_COOKIE);
}

/** Devuelve la persona que entró, o null si no hay sesión válida. */
export async function usuarioActual(): Promise<Usuario | null> {
  const token = (await cookies()).get(NOMBRE_COOKIE)?.value;
  if (!token) return null;

  let usuarioId: string | undefined;
  try {
    const { payload } = await jwtVerify(token, secreto(), {
      algorithms: ["HS256"],
    });
    usuarioId = payload.sub;
  } catch {
    return null; // cookie vencida o alterada
  }
  if (!usuarioId) return null;

  const { data } = await db()
    .from("usuarios")
    .select("id, iglesia_id, nombre, rol, area, activo")
    .eq("id", usuarioId)
    .maybeSingle();
  if (!data || !data.activo) return null; // si el líder la desactivó, ya no entra

  return {
    id: data.id,
    iglesia_id: data.iglesia_id,
    nombre: data.nombre,
    rol: data.rol,
    area: data.area,
  };
}

/** Para páginas que requieren haber entrado. Si no, vuelve a "Entrar". */
export async function exigirUsuario(): Promise<Usuario> {
  const u = await usuarioActual();
  if (!u) redirect("/");
  return u;
}

/** Para páginas y acciones solo del líder. */
export async function exigirLider(): Promise<Usuario> {
  const u = await exigirUsuario();
  if (u.rol !== "lider") redirect("/inicio");
  return u;
}
