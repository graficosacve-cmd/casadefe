// Muestra una versión entregada: imagen(es) en su formato real, caption y autor.
// Se usa en la tarea (quien diseña) y en "Por aprobar" (líder).
import { ExternalLink, Film } from "lucide-react";
import type { Entrega } from "@/lib/consultas-tareas";
import type { Formato } from "@/lib/formatos";
import { fechaHora } from "@/lib/fechas";

const PROPORCION: Record<Formato, string> = {
  reel: "aspect-[9/16]",
  historia: "aspect-[9/16]",
  post: "aspect-[4/5]",
  carrusel: "aspect-[4/5]",
};

export function VistaEntrega({
  entrega: e,
  formato,
  compacta,
}: {
  entrega: Entrega;
  formato: Formato;
  compacta?: boolean;
}) {
  const vertical = formato === "historia" || formato === "reel";
  // Las historias se muestran un poco más angostas para que quepan en pantalla.
  const ancho = vertical
    ? compacta
      ? "w-40"
      : "w-64"
    : compacta
      ? "w-48"
      : "w-full";

  return (
    <div className="space-y-3">
      {e.imagenes.length > 0 && (
        <div
          className={`-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 ${
            e.imagenes.length === 1 ? "justify-center" : ""
          }`}
        >
          {e.imagenes.map((im) => (
            <figure
              key={im.id}
              className={`relative shrink-0 snap-center ${e.imagenes.length > 1 ? (vertical ? "w-56" : "w-[82%]") : ancho}`}
            >
              <div
                className={`${PROPORCION[formato]} overflow-hidden rounded-boton border border-borde bg-dorado-suave shadow-suave`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- imagen privada servida por la app */}
                <img
                  src={`/imagen/${im.id}`}
                  alt={`Diseño, versión ${e.version}${e.imagenes.length > 1 ? `, lámina ${im.orden}` : ""}`}
                  loading="lazy"
                  className="size-full object-contain"
                />
              </div>
              {e.imagenes.length > 1 && (
                <figcaption className="absolute top-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white">
                  {im.orden} / {e.imagenes.length}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {e.enlace && (
        <a
          href={e.enlace}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center gap-3 rounded-boton border border-borde bg-tarjeta px-3 text-sm font-semibold text-vino"
        >
          <Film size={20} strokeWidth={1.75} />
          <span className="flex-1">Ver el video</span>
          <ExternalLink size={16} strokeWidth={1.75} />
        </a>
      )}

      {e.caption && (
        <div className="rounded-boton border border-borde bg-tarjeta p-3">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-dorado">
            Caption
          </p>
          <p className="text-sm leading-relaxed whitespace-pre-line">
            {e.caption}
          </p>
        </div>
      )}

      <p className="text-xs text-texto-suave">
        Versión {e.version}
        {e.autor && ` · ${e.autor}`} · {fechaHora(e.creada_en)}
      </p>
    </div>
  );
}
