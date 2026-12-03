// Piezas visuales que se repiten en toda la app (botones, tarjetas, etiquetas...).
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { Formato } from "@/lib/formatos";
import { FORMATOS } from "@/lib/formatos";

function unir(...clases: (string | false | undefined)[]) {
  return clases.filter(Boolean).join(" ");
}

/* ---------- Botón ---------- */

type VarianteBoton = "principal" | "secundario" | "hecho" | "suave";

const estilosBoton: Record<VarianteBoton, string> = {
  principal: "bg-vino text-white hover:bg-vino-oscuro active:bg-vino-oscuro",
  secundario: "bg-tarjeta text-vino border border-vino/40 hover:bg-vino-suave",
  // Completado: detalle verde suave, no un bloque de color fuerte
  hecho: "bg-hecho-suave text-hecho border border-hecho/30",
  suave: "bg-transparent text-texto-suave hover:bg-borde/50",
};

export function Boton({
  variante = "principal",
  anchoCompleto,
  className,
  children,
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: VarianteBoton;
  anchoCompleto?: boolean;
}) {
  return (
    <button
      className={unir(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-boton px-5 text-[15px] font-semibold transition-colors disabled:opacity-50",
        estilosBoton[variante],
        anchoCompleto && "w-full",
        className,
      )}
      {...resto}
    >
      {children}
    </button>
  );
}

/* ---------- Tarjeta ---------- */

export function Tarjeta({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={unir(
        "rounded-tarjeta border border-borde bg-tarjeta p-4 shadow-suave",
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ---------- Etiqueta ---------- */

type TonoEtiqueta = "vino" | "dorado" | "hecho" | "pendiente" | "neutro";

const estilosEtiqueta: Record<TonoEtiqueta, string> = {
  vino: "bg-vino-suave text-vino",
  dorado: "bg-dorado-suave text-carrusel", // dorado oscuro para que se lea bien
  hecho: "bg-hecho-suave text-hecho",
  pendiente: "bg-pendiente-suave text-pendiente",
  neutro: "bg-borde/60 text-texto-suave",
};

export function Etiqueta({
  tono = "vino",
  children,
}: {
  tono?: TonoEtiqueta;
  children: ReactNode;
}) {
  return (
    <span
      className={unir(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider",
        estilosEtiqueta[tono],
      )}
    >
      {children}
    </span>
  );
}

const estilosFormato: Record<Formato, string> = {
  reel: "bg-reel text-white",
  historia: "bg-historia text-white",
  post: "bg-post-suave text-post",
  carrusel: "bg-carrusel-suave text-carrusel",
};

export function EtiquetaFormato({ formato }: { formato: Formato }) {
  return (
    <span
      className={unir(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider",
        estilosFormato[formato],
      )}
    >
      {FORMATOS[formato].nombre}
    </span>
  );
}

/* ---------- Punto de estado (verde = completado, rojo = no completado) ---------- */

export function PuntoEstado({ completado }: { completado: boolean }) {
  return (
    <span
      className={unir(
        "inline-block size-2 rounded-full",
        completado ? "bg-hecho" : "bg-pendiente",
      )}
      aria-label={completado ? "Completado" : "No completado"}
      role="img"
    />
  );
}

/* ---------- Línea dorada (separador) ---------- */

export function LineaDorada({ className }: { className?: string }) {
  return (
    <hr
      className={unir(
        "h-px border-0 bg-gradient-to-r from-transparent via-dorado-linea to-transparent",
        className,
      )}
    />
  );
}

/* ---------- Saludo en letra manuscrita ---------- */

export function Saludo({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={unir(
        "font-manuscrita text-4xl leading-none text-dorado",
        className,
      )}
    >
      {children}
    </p>
  );
}

/* ---------- Barra de avance ("5 de 7") ---------- */

export function BarraAvance({
  hechas,
  total,
  titulo,
}: {
  hechas: number;
  total: number;
  titulo: string;
}) {
  const porcentaje = total === 0 ? 0 : Math.round((hechas / total) * 100);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span className="text-texto-suave">{titulo}</span>
        <span className="font-semibold">
          {hechas} de {total}
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-borde/70"
        role="progressbar"
        aria-valuenow={hechas}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={titulo}
      >
        <div
          className="h-full rounded-full bg-vino"
          style={{ width: `${porcentaje}%` }}
        />
      </div>
    </div>
  );
}

/* ---------- Campos de formulario ---------- */

export const claseCampo =
  "min-h-12 w-full rounded-boton border border-borde bg-tarjeta px-3 text-base text-texto shadow-suave outline-none placeholder:text-texto-suave/60 focus:border-dorado-linea";

export function Campo({
  etiqueta,
  ayuda,
  children,
}: {
  etiqueta: string;
  ayuda?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm font-semibold">{etiqueta}</span>
      {children}
      {ayuda && <span className="block text-xs text-texto-suave">{ayuda}</span>}
    </label>
  );
}

/* ---------- Mensaje de resultado (error o éxito) ---------- */

export function Aviso({
  tipo,
  children,
}: {
  tipo: "error" | "ok";
  children: ReactNode;
}) {
  return (
    <p
      role={tipo === "error" ? "alert" : "status"}
      className={unir(
        "rounded-boton px-3 py-2.5 text-sm",
        tipo === "error"
          ? "bg-pendiente-suave text-pendiente"
          : "bg-hecho-suave text-hecho",
      )}
    >
      {children}
    </p>
  );
}
