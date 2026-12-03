"use client";
// Todo lo que hace que la app se pueda instalar en el teléfono.
import { useEffect, useState } from "react";
import { Download, PlusSquare, Share, X } from "lucide-react";
import { Boton } from "@/components/ui";

/* Activa el service worker (necesario para instalar la app). */
export function RegistrarServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {});
    }
  }, []);
  return null;
}

// Evento que Chrome/Android manda cuando la app se puede instalar.
type EventoInstalar = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

const CLAVE_OCULTO = "ayuda-instalar-oculta";

function leerOculto() {
  try {
    return localStorage.getItem(CLAVE_OCULTO) === "1";
  } catch {
    return false;
  }
}

/* Tarjeta de ayuda: explica cómo instalar la app según el teléfono. */
export function AyudaInstalar() {
  const [tipo, setTipo] = useState<"iphone" | "android" | null>(null);
  const [eventoInstalar, setEventoInstalar] = useState<EventoInstalar | null>(
    null,
  );

  useEffect(() => {
    const yaInstalada =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (yaInstalada || leerOculto()) return;

    const esIphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
    // Se decide después de cargar porque depende del teléfono de cada persona.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (esIphone) setTipo("iphone");

    const alPoderInstalar = (e: Event) => {
      e.preventDefault();
      setEventoInstalar(e as EventoInstalar);
      setTipo("android");
    };
    window.addEventListener("beforeinstallprompt", alPoderInstalar);
    return () =>
      window.removeEventListener("beforeinstallprompt", alPoderInstalar);
  }, []);

  function ocultar() {
    try {
      localStorage.setItem(CLAVE_OCULTO, "1");
    } catch {}
    setTipo(null);
  }

  async function instalar() {
    if (!eventoInstalar) return;
    await eventoInstalar.prompt();
    await eventoInstalar.userChoice;
    setEventoInstalar(null);
    setTipo(null);
  }

  if (!tipo) return null;

  return (
    <div className="relative w-full rounded-tarjeta border border-borde bg-tarjeta p-4 text-left shadow-suave">
      <button
        onClick={ocultar}
        aria-label="Cerrar ayuda"
        className="absolute right-2 top-2 flex size-11 items-center justify-center text-texto-suave"
      >
        <X size={18} strokeWidth={1.75} />
      </button>
      <p className="pr-8 font-titulo text-xl font-semibold text-vino">
        Instala la app
      </p>
      <p className="mt-1 text-sm text-texto-suave">
        Así se abre en pantalla completa y te llegan los avisos de tus tareas.
      </p>

      {tipo === "iphone" ? (
        <ol className="mt-3 space-y-2 text-sm">
          <li className="flex items-start gap-2">
            <span className="font-semibold text-dorado">1.</span>
            <span>
              Abre esta página en <b>Safari</b>.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-semibold text-dorado">2.</span>
            <span>
              Toca <b>Compartir</b>{" "}
              <Share
                size={17}
                strokeWidth={1.75}
                className="inline align-[-3px] text-vino"
                aria-hidden
              />
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-semibold text-dorado">3.</span>
            <span>
              Elige <b>Añadir a pantalla de inicio</b>{" "}
              <PlusSquare
                size={17}
                strokeWidth={1.75}
                className="inline align-[-3px] text-vino"
                aria-hidden
              />
            </span>
          </li>
        </ol>
      ) : (
        <Boton className="mt-3" anchoCompleto onClick={instalar}>
          <Download size={18} strokeWidth={1.75} /> Instalar en este teléfono
        </Boton>
      )}
    </div>
  );
}
