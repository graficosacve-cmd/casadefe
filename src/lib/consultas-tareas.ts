// Buscar tareas en la base de datos. SOLO en el servidor.
import "server-only";
import { db } from "@/lib/supabase";
import { hoy } from "@/lib/fechas";
import type { Usuario } from "@/lib/sesion";
import type { Categoria, EstadoTarea, Momento } from "@/lib/tareas";
import type { Formato } from "@/lib/formatos";

export type Tarea = {
  id: string;
  categoria: Categoria;
  tipo: string;
  formato: Formato | null;
  titulo: string | null;
  nota: string | null;
  momento: Momento;
  para_todos: boolean;
  estado: EstadoTarea;
  enlace: string | null;
  completada_en: string | null;
  culto: { id: string; fecha: string; titulo: string };
  asignadaPor: string | null;
  completadaPor: string | null;
  completadaPorId: string | null;
  asignados: { id: string; nombre: string }[];
  /** true si la tarea es para mí (no solo "del equipo") */
  mia: boolean;
};

const CAMPOS = `
  id, categoria, tipo, formato, titulo, nota, momento, para_todos, estado,
  enlace, completada_en, completada_por,
  culto:cultos!inner(id, fecha, titulo),
  creador:usuarios!tareas_creada_por_fkey(nombre),
  completador:usuarios!tareas_completada_por_fkey(nombre),
  tarea_asignados(usuario:usuarios(id, nombre))
`;

type Fila = Omit<
  Tarea,
  "culto" | "asignadaPor" | "completadaPor" | "completadaPorId" | "asignados" | "mia"
> & {
  completada_por: string | null;
  culto: Tarea["culto"];
  creador: { nombre: string } | null;
  completador: { nombre: string } | null;
  tarea_asignados: { usuario: { id: string; nombre: string } | null }[];
};

function convertir(f: Fila, yoId: string): Tarea {
  const asignados = f.tarea_asignados
    .map((a) => a.usuario)
    .filter((u): u is { id: string; nombre: string } => !!u);
  return {
    id: f.id,
    categoria: f.categoria,
    tipo: f.tipo,
    formato: f.formato,
    titulo: f.titulo,
    nota: f.nota,
    momento: f.momento,
    para_todos: f.para_todos,
    estado: f.estado,
    enlace: f.enlace,
    completada_en: f.completada_en,
    culto: f.culto,
    asignadaPor: f.creador?.nombre ?? null,
    completadaPor: f.completador?.nombre ?? null,
    completadaPorId: f.completada_por,
    asignados,
    mia: asignados.some((a) => a.id === yoId),
  };
}

/** Días hacia atrás que se siguen mostrando (el trabajo de redes es después del culto). */
const DIAS_ATRAS = 14;

function fechaDesde() {
  const d = new Date(`${hoy()}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - DIAS_ATRAS);
  return d.toISOString().slice(0, 10);
}

/** Orden: por fecha del culto, luego "antes" antes que "después". */
function ordenar(a: Tarea, b: Tarea) {
  return (
    a.culto.fecha.localeCompare(b.culto.fecha) ||
    (a.momento === b.momento ? 0 : a.momento === "antes" ? -1 : 1)
  );
}

/** Las tareas que esta persona puede ver: las suyas y las de todo el equipo. */
export async function tareasDe(yo: Usuario): Promise<Tarea[]> {
  const { data, error } = await db()
    .from("tareas")
    .select(CAMPOS)
    .eq("iglesia_id", yo.iglesia_id)
    .gte("culto.fecha", fechaDesde());
  if (error) throw new Error(`No se pudieron leer las tareas: ${error.message}`);

  return (data as unknown as Fila[])
    .map((f) => convertir(f, yo.id))
    .filter((t) => t.mia || t.para_todos)
    .sort(ordenar);
}

/** Una tarea, solo si esta persona puede verla (suya, del equipo, o es líder). */
export async function unaTarea(yo: Usuario, id: string): Promise<Tarea | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db()
    .from("tareas")
    .select(CAMPOS)
    .eq("iglesia_id", yo.iglesia_id)
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const t = convertir(data as unknown as Fila, yo.id);
  if (t.mia || t.para_todos || yo.rol === "lider") return t;
  return null;
}

/** El próximo culto (hoy o después). */
export async function proximoCulto(iglesiaId: string) {
  const { data } = await db()
    .from("cultos")
    .select("id, fecha, titulo")
    .eq("iglesia_id", iglesiaId)
    .gte("fecha", hoy())
    .order("fecha")
    .limit(1)
    .maybeSingle();
  return data;
}
