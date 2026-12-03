// Entrega una imagen de diseño guardada en la base de datos.
// Solo a quien entró a la app y puede ver esa tarea (la suya, del equipo, o líder).
import { usuarioActual } from "@/lib/sesion";
import { db } from "@/lib/supabase";
import { unaTarea } from "@/lib/consultas-tareas";

export async function GET(
  _: Request,
  { params }: RouteContext<"/imagen/[id]">,
) {
  const noEncontrada = () => new Response("No encontrada", { status: 404 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return noEncontrada();

  const yo = await usuarioActual();
  if (!yo) return new Response("Debes entrar a la app", { status: 401 });

  const { data } = await db()
    .from("imagenes")
    .select("datos, tipo, entrega:entregas!inner(tarea_id)")
    .eq("id", id)
    .eq("iglesia_id", yo.iglesia_id)
    .maybeSingle();
  if (!data) return noEncontrada();

  const { tarea_id } = data.entrega as unknown as { tarea_id: string };
  if (!(await unaTarea(yo, tarea_id))) return noEncontrada();

  return new Response(Buffer.from(data.datos, "base64"), {
    headers: {
      "Content-Type": data.tipo,
      // Una imagen nunca cambia (cada versión es una imagen nueva): el teléfono
      // la guarda en su memoria, pero solo para esta persona ("private").
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
