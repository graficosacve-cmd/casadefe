// Conexión con la base de datos. SOLO se usa en el servidor:
// "server-only" hace que falle si alguien la intenta usar en el teléfono.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

export function db() {
  if (!cliente) {
    const url = process.env.SUPABASE_URL;
    const clave = process.env.SUPABASE_SECRET_KEY;
    if (!url || !clave) {
      throw new Error(
        "Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en las variables de entorno.",
      );
    }
    cliente = createClient(url, clave, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cliente;
}

// Por ahora solo existe una iglesia. Más adelante esto vendrá del dominio o de la sesión.
export const NOMBRE_IGLESIA = "Casa de Fe";

export async function idIglesia(): Promise<string> {
  const { data, error } = await db()
    .from("iglesias")
    .select("id")
    .eq("nombre", NOMBRE_IGLESIA)
    .single();
  if (error || !data)
    throw new Error(
      `No se encontró la iglesia "${NOMBRE_IGLESIA}" en la base de datos.`,
    );
  return data.id;
}
