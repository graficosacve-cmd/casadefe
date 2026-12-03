"use server";
// Guardar una tarea nueva. Solo líderes; todo se revisa aquí en el servidor.
import { revalidatePath } from "next/cache";
import { exigirLider } from "@/lib/sesion";
import { db } from "@/lib/supabase";
import { FORMATOS, type Formato } from "@/lib/formatos";
import {
  TIPOS_SERVICIO,
  textoAvisoNuevaTarea,
  type TipoServicio,
} from "@/lib/tareas";
import { after } from "next/server";
import { avisar, todosDe } from "@/lib/avisos";
import { enlaceWhatsApp, urlApp } from "@/lib/url";

export type EstadoAsignar = {
  error?: string;
  ok?: string;
  clave?: number;
  /** Enlace para avisar también por WhatsApp */
  whatsapp?: string;
} | null;

const esUuid = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);
const texto = (v: FormDataEntryValue | null, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

export async function asignarTarea(
  _: EstadoAsignar,
  form: FormData,
): Promise<EstadoAsignar> {
  const yo = await exigirLider();

  const categoria = form.get("categoria");
  const momento = form.get("momento");
  const cultoId = form.get("culto");
  const paraTodos = form.get("para_todos") === "si";
  const asignados = [...new Set(form.getAll("asignados"))];
  const titulo = texto(form.get("titulo"), 80);
  const nota = texto(form.get("nota"), 400);

  // 1. Qué tarea es
  let tipo: string;
  let formato: Formato | null = null;
  if (categoria === "servicio") {
    const t = form.get("tipo");
    if (typeof t !== "string" || !(t in TIPOS_SERVICIO))
      return { error: "Elige qué tarea es." };
    tipo = t as TipoServicio;
    if (tipo === "otra" && titulo.length < 3)
      return {
        error: "Para «Otra», escribe un título que diga qué hay que hacer.",
      };
  } else if (categoria === "redes") {
    const f = form.get("formato");
    if (typeof f !== "string" || !(f in FORMATOS))
      return { error: "Elige el formato." };
    formato = f as Formato;
    tipo = formato === "reel" ? "reel" : "diseno";
  } else {
    return { error: "Elige el tipo de tarea." };
  }

  if (momento !== "antes" && momento !== "despues")
    return { error: "Elige cuándo se hace." };

  // 2. El culto debe ser de mi iglesia
  if (!esUuid(cultoId)) return { error: "Elige el culto." };
  const { data: culto } = await db()
    .from("cultos")
    .select("id, fecha")
    .eq("id", cultoId)
    .eq("iglesia_id", yo.iglesia_id)
    .maybeSingle();
  if (!culto) return { error: "No se encontró ese culto." };

  // 3. A quién: personas activas de mi iglesia, o todo el equipo
  let nombres: string[] = [];
  if (!paraTodos) {
    if (asignados.length === 0 || !asignados.every(esUuid))
      return { error: "Elige a quién se asigna (o «Todo el equipo»)." };
    const { data: personas } = await db()
      .from("usuarios")
      .select("id, nombre")
      .eq("iglesia_id", yo.iglesia_id)
      .eq("activo", true)
      .in("id", asignados as string[]);
    if (!personas || personas.length !== asignados.length)
      return {
        error: "Alguna persona elegida ya no está activa. Recarga la página.",
      };
    nombres = personas.map((p) => p.nombre);
  }

  // 4. Guardar
  const { data: tarea, error } = await db()
    .from("tareas")
    .insert({
      iglesia_id: yo.iglesia_id,
      culto_id: cultoId,
      categoria,
      tipo,
      formato,
      titulo: titulo || null,
      nota: nota || null,
      momento,
      para_todos: paraTodos,
      creada_por: yo.id,
    })
    .select("id")
    .single();
  if (error || !tarea) {
    console.error("asignarTarea:", error?.message);
    return { error: "No se pudo guardar la tarea. Intenta de nuevo." };
  }

  if (!paraTodos) {
    const { error: e2 } = await db()
      .from("tarea_asignados")
      .insert(
        (asignados as string[]).map((usuario_id) => ({
          iglesia_id: yo.iglesia_id,
          tarea_id: tarea.id,
          usuario_id,
        })),
      );
    if (e2) {
      // Si falla, deshacemos la tarea para no dejarla sin dueño.
      await db().from("tareas").delete().eq("id", tarea.id);
      console.error("asignarTarea (asignados):", e2.message);
      return { error: "No se pudo guardar la tarea. Intenta de nuevo." };
    }
  }

  // Aviso al teléfono de cada persona (después de responder, para no hacer esperar).
  const mensaje = textoAvisoNuevaTarea({
    categoria,
    tipo: categoria === "servicio" ? (tipo as TipoServicio) : null,
    formato,
    titulo,
    momento,
    fechaCulto: culto.fecha,
  });
  const ruta = `/tareas/${tarea.id}`;
  after(async () => {
    const para = paraTodos
      ? await todosDe(yo.iglesia_id, yo.id)
      : (asignados as string[]);
    await avisar(para, {
      titulo: "Casa de Fe · Tarea nueva",
      cuerpo: mensaje,
      url: ruta,
    });
  });

  revalidatePath("/", "layout");
  const quien = paraTodos ? "todo el equipo" : unirNombres(nombres);
  return {
    ok: `Tarea asignada a ${quien}.`,
    clave: Date.now(),
    whatsapp: enlaceWhatsApp(
      `${mensaje}\n\nÁbrela en la app: ${await urlApp()}${ruta}`,
    ),
  };
}

function unirNombres(n: string[]) {
  return n.length <= 1
    ? (n[0] ?? "")
    : `${n.slice(0, -1).join(", ")} y ${n.at(-1)}`;
}
