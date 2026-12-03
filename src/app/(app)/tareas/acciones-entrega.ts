"use server";
// Entregar un diseño (post, historia, carrusel) o un reel para que el líder lo apruebe.
// Las imágenes llegan comprimidas desde el teléfono y se guardan en la base de datos.
import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/sesion";
import { db } from "@/lib/supabase";
import { unaTarea } from "@/lib/consultas-tareas";
import { MAX_LAMINAS, nombreTarea } from "@/lib/tareas";
import { after } from "next/server";
import { avisar, lideresDe } from "@/lib/avisos";

export type EstadoEntrega = { error?: string; ok?: string } | null;

/** Peso máximo por imagen (el teléfono la deja en ~350 KB). */
const PESO_MAXIMO = 450_000;
const MAX_CAPTION = 2200; // el límite de Instagram

const texto = (v: FormDataEntryValue | null, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

function esJpeg(b: Buffer) {
  return b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
}

export async function entregarDiseno(
  _: EstadoEntrega,
  form: FormData,
): Promise<EstadoEntrega> {
  const yo = await exigirUsuario();
  const t = await unaTarea(yo, texto(form.get("id"), 36));
  if (!t || t.categoria !== "redes" || !t.formato)
    return { error: "No se encontró esta tarea de redes." };
  if (t.estado !== "pendiente" && t.estado !== "cambios_pedidos")
    return {
      error:
        t.estado === "en_revision"
          ? "Ya hay una versión esperando la revisión del líder."
          : "Este diseño ya fue aprobado.",
    };

  const caption = texto(form.get("caption"), MAX_CAPTION);
  if (caption.length < 3)
    return { error: "Escribe el caption de la publicación." };

  // Reel: solo enlace del video + caption
  let enlace: string | null = null;
  const imagenes: {
    datos: string;
    peso: number;
    ancho: number;
    alto: number;
  }[] = [];

  if (t.formato === "reel") {
    try {
      const u = new URL(texto(form.get("enlace"), 500));
      if (u.protocol !== "https:") throw new Error();
      enlace = u.toString();
    } catch {
      return {
        error:
          "Pega el enlace del video (Drive o Dropbox, empieza con https://).",
      };
    }
  } else {
    const archivos = form
      .getAll("imagenes")
      .filter((f): f is File => f instanceof File && f.size > 0);
    const medidas = form.getAll("medidas").map(String);
    if (archivos.length === 0) return { error: "Sube la imagen del diseño." };
    if (t.formato !== "carrusel" && archivos.length > 1)
      return { error: "Este formato lleva una sola imagen." };
    if (t.formato === "carrusel" && archivos.length < 2)
      return { error: "Un carrusel lleva al menos 2 láminas." };
    if (archivos.length > MAX_LAMINAS)
      return { error: `Máximo ${MAX_LAMINAS} láminas.` };

    for (const [i, f] of archivos.entries()) {
      if (f.size > PESO_MAXIMO)
        return {
          error:
            "Una imagen pesa demasiado. Vuelve a elegirla para que la app la comprima.",
        };
      const b = Buffer.from(await f.arrayBuffer());
      if (!esJpeg(b))
        return {
          error: "Una de las imágenes no es válida. Vuelve a elegirla.",
        };
      const [ancho, alto] = (medidas[i] ?? "")
        .split("x")
        .map((n) => Math.min(Math.max(parseInt(n) || 0, 0), 10000));
      imagenes.push({
        datos: b.toString("base64"),
        peso: b.length,
        ancho,
        alto,
      });
    }
  }

  // Número de versión: la siguiente a la última
  const { data: ultima } = await db()
    .from("entregas")
    .select("version")
    .eq("tarea_id", t.id)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: entrega, error } = await db()
    .from("entregas")
    .insert({
      iglesia_id: yo.iglesia_id,
      tarea_id: t.id,
      usuario_id: yo.id,
      version: (ultima?.version ?? 0) + 1,
      enlace,
      caption,
    })
    .select("id, version")
    .single();
  if (error || !entrega) {
    console.error("entregarDiseno:", error?.message);
    return { error: "No se pudo enviar. Intenta de nuevo." };
  }

  // Si algo falla después, se borra la entrega (y sus imágenes) para no dejar nada a medias.
  const deshacer = () => db().from("entregas").delete().eq("id", entrega.id);

  if (imagenes.length > 0) {
    const { error: e2 } = await db()
      .from("imagenes")
      .insert(
        imagenes.map((im, i) => ({
          iglesia_id: yo.iglesia_id,
          entrega_id: entrega.id,
          orden: i + 1,
          ancho: im.ancho || null,
          alto: im.alto || null,
          peso: im.peso,
          datos: im.datos,
        })),
      );
    if (e2) {
      await deshacer();
      console.error("entregarDiseno (imágenes):", e2.message);
      return {
        error: "No se pudieron guardar las imágenes. Intenta de nuevo.",
      };
    }
  }

  const { data: cambiada, error: e3 } = await db()
    .from("tareas")
    .update({
      estado: "en_revision",
      completada_por: null,
      completada_en: null,
    })
    .eq("id", t.id)
    .in("estado", ["pendiente", "cambios_pedidos"])
    .select("id");
  if (e3 || !cambiada?.length) {
    await deshacer();
    return {
      error: "Otra persona acaba de enviar una versión. Recarga la página.",
    };
  }

  after(async () => {
    await avisar(await lideresDe(yo.iglesia_id, yo.id), {
      titulo: "Casa de Fe · Por aprobar",
      cuerpo: `${yo.nombre} envió un diseño para aprobar: ${nombreTarea(t)}.`,
      url: "/aprobar",
    });
  });

  revalidatePath("/", "layout");
  return { ok: `Versión ${entrega.version} enviada al líder para aprobar.` };
}
