"use client";
// Pantalla "Entrar": 1) escribir tu nombre (con sugerencias)  2) escribir tu PIN de 4 números.
import { useEffect, useState, useTransition, type ReactNode } from "react";
import Image from "next/image";
import { ChevronLeft, Delete, Lock, Search } from "lucide-react";
import {
  buscarNombres,
  entrar,
  type ResultadoEntrar,
} from "@/app/acciones-entrar";

type Persona = { id: string; nombre: string };

function mensajeDeError(r: ResultadoEntrar): string {
  switch (r.error) {
    case "pin_incorrecto":
      return r.intentosRestantes === 1
        ? "PIN incorrecto. Te queda 1 intento."
        : `PIN incorrecto. Te quedan ${r.intentosRestantes} intentos.`;
    case "bloqueado": {
      const hora = new Date(r.bloqueadoHasta).toLocaleTimeString("es", {
        hour: "numeric",
        minute: "2-digit",
      });
      return `Por seguridad, este usuario está bloqueado hasta las ${hora}. Intenta más tarde o habla con tu líder.`;
    }
    case "no_existe":
      return "No encontramos a esta persona. Habla con tu líder.";
    default:
      return "Algo falló al entrar. Revisa tu internet e intenta de nuevo.";
  }
}

export function FormularioEntrar({
  encabezado,
  pie,
}: {
  encabezado: ReactNode; // logo, título y "Bienvenido" (solo en el paso 1)
  pie: ReactNode; // ayuda para instalar (solo en el paso 1)
}) {
  const [elegida, setElegida] = useState<Persona | null>(null);
  const [texto, setTexto] = useState("");
  const [sugerencias, setSugerencias] = useState<Persona[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, iniciarEnvio] = useTransition();

  // Mientras la persona escribe, le pedimos al servidor los nombres que coinciden.
  // La lista completa del equipo nunca llega al teléfono.
  useEffect(() => {
    const q = texto.trim();
    if (q.length < 2) return;
    let vigente = true;
    const espera = setTimeout(async () => {
      const r = await buscarNombres(q);
      if (vigente) {
        setSugerencias(r);
        setBuscando(false);
      }
    }, 200);
    return () => {
      vigente = false;
      clearTimeout(espera);
    };
  }, [texto]);

  const mostrarSugerencias = texto.trim().length >= 2 && !buscando;

  function elegir(p: Persona) {
    setElegida(p);
    setError(null);
    setPin("");
  }

  // Al completar 4 números, se intenta entrar automáticamente.
  useEffect(() => {
    if (pin.length !== 4 || !elegida) return;
    iniciarEnvio(async () => {
      const r = await entrar(elegida.id, pin);
      // Si entró bien, el servidor ya nos llevó a /inicio y no llega aquí.
      if (r) {
        setError(mensajeDeError(r));
        setPin("");
      }
    });
  }, [pin, elegida]);

  function tocarNumero(n: string) {
    if (enviando) return;
    setError(null);
    setPin((p) => (p.length < 4 ? p + n : p));
  }

  function borrar() {
    if (enviando) return;
    setPin((p) => p.slice(0, -1));
  }

  // Teclado físico (computadora): números y borrar
  useEffect(() => {
    if (!elegida) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) tocarNumero(e.key);
      if (e.key === "Backspace") borrar();
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  });

  /* ---------- Paso 1: escribir el nombre ---------- */
  if (!elegida) {
    return (
      <div className="flex w-full flex-col items-center gap-5">
        {encabezado}
        <div className="w-full space-y-3 text-left">
          <label
            htmlFor="nombre"
            className="block text-center text-sm font-medium text-texto-suave"
          >
            Escribe tu nombre
          </label>
          <div className="flex min-h-12 items-center gap-2 rounded-boton border border-borde bg-tarjeta px-3 shadow-suave focus-within:border-dorado-linea">
            <Search
              size={18}
              strokeWidth={1.75}
              className="text-texto-suave"
              aria-hidden
            />
            <input
              id="nombre"
              value={texto}
              onChange={(e) => {
                setTexto(e.target.value);
                setBuscando(e.target.value.trim().length >= 2);
              }}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  mostrarSugerencias &&
                  sugerencias.length === 1
                )
                  elegir(sugerencias[0]);
              }}
              placeholder="Ej. María"
              autoComplete="off"
              autoCapitalize="words"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              className="h-12 flex-1 bg-transparent text-base outline-none placeholder:text-texto-suave/60"
            />
          </div>

          {mostrarSugerencias && sugerencias.length > 0 && (
            <ul
              className="divide-y divide-borde overflow-hidden rounded-tarjeta border border-borde bg-tarjeta shadow-suave"
              aria-label="Nombres que coinciden"
            >
              {sugerencias.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => elegir(p)}
                    className="flex min-h-13 w-full items-center gap-3 px-4 text-left text-[15px] font-medium active:bg-vino-suave"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-vino-suave font-titulo text-lg font-semibold text-vino">
                      {p.nombre.charAt(0)}
                    </span>
                    {p.nombre}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {mostrarSugerencias && sugerencias.length === 0 && (
            <p className="text-center text-sm text-texto-suave">
              No encontramos ese nombre. Revisa cómo lo escribiste o habla con
              tu líder.
            </p>
          )}
          {texto.trim().length < 2 && (
            <p className="text-center text-xs text-texto-suave">
              Cuando aparezca tu nombre, tócalo.
            </p>
          )}
        </div>
        <div className="mt-2 w-full">{pie}</div>
      </div>
    );
  }

  /* ---------- Paso 2: escribir el PIN ---------- */
  const teclas = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
  return (
    <div className="w-full space-y-5">
      <Image
        src="/simbolo.png"
        alt="Casa de Fe"
        width={44}
        height={43}
        className="mx-auto"
      />
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            setElegida(null);
            setPin("");
            setError(null);
          }}
          className="-ml-2 flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-vino"
        >
          <ChevronLeft size={18} strokeWidth={1.75} /> Cambiar
        </button>
        <span className="flex items-center gap-1.5 text-xs text-texto-suave">
          <Lock size={14} strokeWidth={1.75} aria-hidden /> PIN de 4 números
        </span>
      </div>

      <p className="text-center font-titulo text-3xl font-semibold">
        {elegida.nombre}
      </p>

      {/* Los 4 puntos del PIN */}
      <div
        className="flex justify-center gap-4"
        aria-label={`${pin.length} de 4 números escritos`}
        role="status"
      >
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`size-3.5 rounded-full border transition-colors ${
              i < pin.length
                ? "border-vino bg-vino"
                : "border-dorado-linea bg-transparent"
            }`}
          />
        ))}
      </div>

      <p className="min-h-10 text-center text-sm text-pendiente" role="alert">
        {enviando ? (
          <span className="text-texto-suave">Revisando…</span>
        ) : (
          error
        )}
      </p>

      {/* Teclado numérico grande */}
      <div className="mx-auto grid max-w-72 grid-cols-3 gap-3">
        {teclas.map((n) => (
          <TeclaPin key={n} onClick={() => tocarNumero(n)} disabled={enviando}>
            {n}
          </TeclaPin>
        ))}
        <span />
        <TeclaPin onClick={() => tocarNumero("0")} disabled={enviando}>
          0
        </TeclaPin>
        <button
          onClick={borrar}
          disabled={enviando || pin.length === 0}
          aria-label="Borrar"
          className="flex h-16 items-center justify-center rounded-tarjeta text-texto-suave disabled:opacity-40"
        >
          <Delete size={24} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

function TeclaPin({
  children,
  ...resto
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...resto}
      className="flex h-16 items-center justify-center rounded-tarjeta border border-borde bg-tarjeta text-2xl font-medium text-texto shadow-suave transition-colors active:bg-vino-suave disabled:opacity-50"
    >
      {children}
    </button>
  );
}
