// Los tipos de tarea: cómo se llaman, cuándo suelen hacerse y cómo se terminan.
// Lo usan tanto el teléfono (formularios) como el servidor (validar y avisos).
import { FORMATOS, type Formato } from "@/lib/formatos";
import { fechaLarga } from "@/lib/fechas";

export type Categoria = "servicio" | "redes";
export type Momento = "antes" | "despues";
export type TipoServicio =
  | "protocolo"
  | "pantalla"
  | "fotos"
  | "video"
  | "anotaciones"
  | "otra";

export const TIPOS_SERVICIO: Record<
  TipoServicio,
  { nombre: string; frase: string; paraTerminar: string }
> = {
  protocolo: {
    nombre: "Ayudar a protocolo",
    frase: "ayudar a protocolo",
    paraTerminar: "tocar el botón «Hecho».",
  },
  pantalla: {
    nombre: "Cambiar la pantalla",
    frase: "cambiar la pantalla",
    paraTerminar: "tocar el botón «Hecho».",
  },
  fotos: {
    nombre: "Tomar fotos",
    frase: "tomar fotos",
    paraTerminar:
      "pegar el enlace de Drive o Dropbox (opcional) y marcar «Subidas».",
  },
  video: {
    nombre: "Grabar video",
    frase: "grabar video",
    paraTerminar:
      "pegar el enlace de Drive o Dropbox (opcional) y marcar «Subido».",
  },
  anotaciones: {
    nombre: "Anotaciones de la prédica",
    frase: "tomar anotaciones de la prédica",
    paraTerminar: "escribir o pegar las notas de la prédica en la app.",
  },
  otra: {
    nombre: "Otra",
    frase: "una tarea",
    paraTerminar: "tocar el botón «Hecho».",
  },
};

export const FRASE_FORMATO: Record<Formato, string> = {
  reel: "editar un reel",
  historia: "diseñar una historia",
  post: "diseñar un post",
  carrusel: "diseñar un carrusel",
};

export function paraTerminar(
  categoria: Categoria,
  tipo: TipoServicio | null,
  formato: Formato | null,
) {
  if (categoria === "servicio" && tipo) return TIPOS_SERVICIO[tipo].paraTerminar;
  if (formato === "reel")
    return "pegar el enlace del video y escribir el caption. Luego queda «En revisión».";
  if (formato === "carrusel")
    return "subir las láminas en orden y escribir el caption. Luego queda «En revisión».";
  return "subir la imagen y escribir el caption. Luego queda «En revisión».";
}

export const MOMENTOS: Record<Momento, { nombre: string; enFrase: string }> = {
  antes: { nombre: "Antes y durante", enFrase: "antes y durante el culto" },
  despues: { nombre: "Después", enFrase: "después del culto" },
};

/** Nombre corto de una tarea para listas: el título si tiene, si no el tipo. */
export function nombreTarea(t: {
  titulo: string | null;
  tipo: string;
  formato: string | null;
}) {
  if (t.titulo) return t.titulo;
  if (t.formato) return FORMATOS[t.formato as Formato].nombre;
  return TIPOS_SERVICIO[t.tipo as TipoServicio]?.nombre ?? "Tarea";
}

/** "Tienes una tarea nueva: te toca diseñar un post después del culto del domingo 6 de diciembre." */
export function textoAvisoNuevaTarea(t: {
  categoria: Categoria;
  tipo: TipoServicio | null;
  formato: Formato | null;
  titulo: string;
  momento: Momento;
  fechaCulto: string;
}) {
  let frase =
    t.categoria === "redes" && t.formato
      ? FRASE_FORMATO[t.formato]
      : t.tipo
        ? TIPOS_SERVICIO[t.tipo].frase
        : "una tarea";
  if (t.titulo) frase += ` («${t.titulo}»)`;
  return `Tienes una tarea nueva: te toca ${frase} ${MOMENTOS[t.momento].enFrase} del ${fechaLarga(t.fechaCulto).toLowerCase()}.`;
}
