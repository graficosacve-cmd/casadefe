"use client";
// Formulario para entregar un diseño (o reel) y enviarlo al líder.
import {
  useActionState,
  useRef,
  useState,
  startTransition,
  type FormEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Link2,
  Send,
  TriangleAlert,
  X,
} from "lucide-react";
import { Aviso, Boton, Campo, claseCampo } from "@/components/ui";
import { comprimir } from "@/lib/comprimir";
import { FORMATOS, type Formato } from "@/lib/formatos";
import { MAX_LAMINAS } from "@/lib/tareas";
import { entregarDiseno } from "./acciones-entrega";

type Lamina = {
  clave: string;
  blob: Blob;
  url: string;
  ancho: number;
  alto: number;
};

const RELACION: Record<Formato, number> = {
  reel: 9 / 16,
  historia: 9 / 16,
  post: 4 / 5,
  carrusel: 4 / 5,
};
const PROPORCION: Record<Formato, string> = {
  reel: "aspect-[9/16]",
  historia: "aspect-[9/16]",
  post: "aspect-[4/5]",
  carrusel: "aspect-[4/5]",
};

export function FormularioEntrega({
  id,
  formato,
  esNuevaVersion,
  captionInicial,
  enlaceInicial,
}: {
  id: string;
  formato: Formato;
  esNuevaVersion: boolean;
  captionInicial: string;
  enlaceInicial: string;
}) {
  const [estado, accion, enviando] = useActionState(entregarDiseno, null);
  const [laminas, setLaminas] = useState<Lamina[]>([]);
  const [procesando, setProcesando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [caption, setCaption] = useState(captionInicial);
  const [enlace, setEnlace] = useState(enlaceInicial);
  const selector = useRef<HTMLInputElement>(null);

  const esReel = formato === "reel";
  const esCarrusel = formato === "carrusel";
  const f = FORMATOS[formato];

  async function elegir(archivos: FileList | null) {
    if (!archivos?.length) return;
    setAviso(null);
    setProcesando(true);
    try {
      const lista = [...archivos].slice(
        0,
        esCarrusel ? MAX_LAMINAS - laminas.length : 1,
      );
      const nuevas: Lamina[] = [];
      for (const a of lista) {
        const { blob, ancho, alto } = await comprimir(a);
        nuevas.push({
          clave: crypto.randomUUID(),
          blob,
          url: URL.createObjectURL(blob),
          ancho,
          alto,
        });
      }
      setLaminas((l) => {
        if (!esCarrusel) l.forEach((x) => URL.revokeObjectURL(x.url));
        return esCarrusel ? [...l, ...nuevas] : nuevas;
      });
      if (esCarrusel && archivos.length > lista.length)
        setAviso(`Un carrusel lleva máximo ${MAX_LAMINAS} láminas.`);
    } catch {
      setAviso(
        "No se pudo abrir una de las imágenes. Prueba con otra (JPG o PNG).",
      );
    } finally {
      setProcesando(false);
      if (selector.current) selector.current.value = "";
    }
  }

  function quitar(clave: string) {
    setLaminas((l) => {
      const quitada = l.find((x) => x.clave === clave);
      if (quitada) URL.revokeObjectURL(quitada.url);
      return l.filter((x) => x.clave !== clave);
    });
  }

  function mover(i: number, paso: -1 | 1) {
    setLaminas((l) => {
      const c = [...l];
      [c[i], c[i + paso]] = [c[i + paso], c[i]];
      return c;
    });
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    laminas.forEach((l, i) => {
      datos.append(
        "imagenes",
        new File([l.blob], `lamina-${i + 1}.jpg`, { type: "image/jpeg" }),
      );
      datos.append("medidas", `${l.ancho}x${l.alto}`);
    });
    startTransition(() => accion(datos));
  }

  const medidaDistinta = laminas.some(
    (l) => Math.abs(l.ancho / l.alto - RELACION[formato]) > 0.03,
  );
  const listo =
    caption.trim().length >= 3 &&
    (esReel
      ? enlace.trim().length > 0
      : esCarrusel
        ? laminas.length >= 2
        : laminas.length === 1);

  return (
    <form onSubmit={enviar} className="space-y-5">
      <input type="hidden" name="id" value={id} />
      <h2 className="text-2xl text-vino">
        {esNuevaVersion ? "Subir nueva versión" : "Entregar diseño"}
      </h2>

      {esReel ? (
        <Campo
          etiqueta="Enlace del video"
          ayuda="Sube el reel a Drive o Dropbox y pega aquí el enlace."
        >
          <div className="relative">
            <Link2
              size={18}
              strokeWidth={1.75}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-texto-suave"
            />
            <input
              name="enlace"
              type="url"
              inputMode="url"
              required
              placeholder="https://drive.google.com/…"
              value={enlace}
              onChange={(e) => setEnlace(e.target.value)}
              className={`${claseCampo} pl-10`}
            />
          </div>
        </Campo>
      ) : (
        <section className="space-y-3">
          <p className="text-sm font-semibold">
            {esCarrusel
              ? `Láminas en orden (${laminas.length} de máx. ${MAX_LAMINAS})`
              : "Imagen del diseño"}
          </p>

          {laminas.length > 0 && (
            <div
              className={
                esCarrusel
                  ? "grid grid-cols-2 gap-3"
                  : formato === "historia"
                    ? "mx-auto w-56"
                    : "w-full"
              }
            >
              {laminas.map((l, i) => (
                <div key={l.clave} className="space-y-1.5">
                  <div
                    className={`relative ${PROPORCION[formato]} overflow-hidden rounded-boton border border-borde bg-dorado-suave`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local */}
                    <img
                      src={l.url}
                      alt={`Lámina ${i + 1}`}
                      className="size-full object-contain"
                    />
                    {esCarrusel && (
                      <span className="absolute top-1.5 left-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white">
                        {i + 1}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => quitar(l.clave)}
                      aria-label={`Quitar lámina ${i + 1}`}
                      className="absolute top-1 right-1 grid size-9 place-items-center rounded-full bg-black/55 text-white"
                    >
                      <X size={16} strokeWidth={2} />
                    </button>
                  </div>
                  {esCarrusel && laminas.length > 1 && (
                    <div className="flex justify-between">
                      <button
                        type="button"
                        disabled={i === 0}
                        onClick={() => mover(i, -1)}
                        aria-label={`Mover lámina ${i + 1} antes`}
                        className="grid size-10 place-items-center rounded-full border border-borde text-vino disabled:opacity-30"
                      >
                        <ArrowLeft size={16} strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        disabled={i === laminas.length - 1}
                        onClick={() => mover(i, 1)}
                        aria-label={`Mover lámina ${i + 1} después`}
                        className="grid size-10 place-items-center rounded-full border border-borde text-vino disabled:opacity-30"
                      >
                        <ArrowRight size={16} strokeWidth={1.75} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {medidaDistinta && (
            <p className="flex gap-2 rounded-boton bg-dorado-suave px-3 py-2.5 text-xs">
              <TriangleAlert
                size={16}
                strokeWidth={1.75}
                className="shrink-0 text-dorado"
              />
              La medida no coincide con {f.nombre} ({f.medida}). Revisa el
              formato antes de enviar.
            </p>
          )}

          {(esCarrusel ? laminas.length < MAX_LAMINAS : true) && (
            <label
              className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-boton border border-dashed border-vino/50 bg-vino-suave/40 px-4 text-[15px] font-semibold text-vino ${
                procesando ? "opacity-60" : ""
              }`}
            >
              <ImagePlus size={18} strokeWidth={1.75} />
              {procesando
                ? "Preparando imagen…"
                : esCarrusel
                  ? laminas.length === 0
                    ? "Elegir láminas"
                    : "Agregar más láminas"
                  : laminas.length === 0
                    ? "Elegir imagen"
                    : "Cambiar imagen"}
              <input
                ref={selector}
                type="file"
                accept="image/*"
                multiple={esCarrusel}
                disabled={procesando}
                onChange={(e) => elegir(e.target.files)}
                className="sr-only"
              />
            </label>
          )}
          <p className="text-xs text-texto-suave">
            Se comprime en tu teléfono antes de enviarse. Medida ideal:{" "}
            {f.medida} ({f.proporcion}).
          </p>
        </section>
      )}

      <Campo
        etiqueta="Caption"
        ayuda="Escribe el texto de la publicación y pon los hashtags al final."
      >
        <textarea
          name="caption"
          required
          rows={6}
          maxLength={2200}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={"Texto de la publicación…\n\n#CasaDeFe #IglesiaCasaDeFe"}
          className={`${claseCampo} py-2.5 leading-relaxed`}
        />
      </Campo>
      <p className="-mt-3 text-right text-[11px] text-texto-suave">
        {caption.length} / 2200 ·{" "}
        {(caption.match(/#[\p{L}\p{N}_]+/gu) ?? []).length} hashtags
      </p>

      {aviso && <Aviso tipo="error">{aviso}</Aviso>}
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}

      <Boton
        type="submit"
        anchoCompleto
        disabled={!listo || enviando || procesando}
      >
        <Send size={18} strokeWidth={1.75} />
        {enviando ? "Enviando…" : "Enviar al líder para aprobar"}
      </Boton>
    </form>
  );
}
