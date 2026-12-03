"use client";
// Activar / desactivar los avisos en ESTE teléfono.
import { useCallback, useEffect, useState } from "react";
import { Bell, BellOff, BellRing, LogOut, Share, X } from "lucide-react";
import { Boton } from "@/components/ui";
import {
  avisoDePrueba,
  guardarSuscripcion,
  quitarSuscripcion,
} from "@/app/(app)/mas/acciones-avisos";

type EstadoAvisos =
  | "cargando"
  | "instalar-iphone" // iPhone: solo funciona con la app instalada
  | "sin-soporte"
  | "bloqueado"
  | "apagado"
  | "activo";

function llavePublica() {
  const base64 = process.env.NEXT_PUBLIC_VAPID_PUBLICA ?? "";
  const b = (base64 + "=".repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  return Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
}

const esIphone = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const instalada = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

async function suscripcionActual() {
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

/** Lógica compartida por el panel de "Más" y la invitación del Inicio. */
export function useAvisos() {
  const [estado, setEstado] = useState<EstadoAvisos>("cargando");
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState(false);

  const revisar = useCallback(async () => {
    const soporta =
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window;
    if (!soporta)
      return setEstado(
        esIphone() && !instalada() ? "instalar-iphone" : "sin-soporte",
      );
    if (Notification.permission === "denied") return setEstado("bloqueado");
    const sub = await suscripcionActual();
    if (sub && Notification.permission === "granted") {
      // Lo volvemos a guardar: por si en este teléfono ahora entró otra persona.
      await guardarSuscripcion(JSON.parse(JSON.stringify(sub)));
      return setEstado("activo");
    }
    setEstado("apagado");
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- revisar el teléfono al abrir
    revisar().catch(() => setEstado("sin-soporte"));
  }, [revisar]);

  async function activar() {
    setOcupado(true);
    setFallo(false);
    try {
      const permiso = await Notification.requestPermission();
      if (permiso !== "granted")
        return setEstado(permiso === "denied" ? "bloqueado" : "apagado");
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: llavePublica(),
        }));
      const r = await guardarSuscripcion(JSON.parse(JSON.stringify(sub)));
      setEstado(r.ok ? "activo" : "apagado");
    } catch {
      setFallo(true); // por ejemplo, sin internet: se puede intentar de nuevo
      setEstado("apagado");
    } finally {
      setOcupado(false);
    }
  }

  async function desactivar() {
    setOcupado(true);
    try {
      const sub = await suscripcionActual();
      if (sub) {
        await quitarSuscripcion(sub.endpoint);
        await sub.unsubscribe();
      }
      setEstado("apagado");
    } finally {
      setOcupado(false);
    }
  }

  return { estado, ocupado, fallo, activar, desactivar };
}

/** Panel completo, en "Más". */
export function PanelAvisos() {
  const { estado, ocupado, fallo, activar, desactivar } = useAvisos();
  const [probado, setProbado] = useState(false);

  if (estado === "cargando")
    return <p className="text-sm text-texto-suave">Revisando avisos…</p>;

  if (estado === "instalar-iphone")
    return (
      <div className="space-y-2 text-sm">
        <p className="font-semibold">En iPhone, primero instala la app</p>
        <ol className="list-decimal space-y-1 pl-5 text-texto-suave">
          <li>
            Abre esta página en Safari y toca{" "}
            <Share size={14} className="inline" strokeWidth={1.75} /> Compartir.
          </li>
          <li>Elige «Añadir a pantalla de inicio».</li>
          <li>Abre la app desde el ícono y vuelve aquí a «Más».</li>
        </ol>
        <p className="text-xs text-texto-suave">
          Se necesita iOS 16.4 o más nuevo.
        </p>
      </div>
    );

  if (estado === "sin-soporte")
    return (
      <p className="text-sm text-texto-suave">
        Este navegador no permite avisos. Prueba abriendo la app desde Chrome
        (Android) o instalada en la pantalla de inicio (iPhone).
      </p>
    );

  if (estado === "bloqueado")
    return (
      <div className="space-y-1 text-sm">
        <p className="flex items-center gap-2 font-semibold text-pendiente">
          <BellOff size={18} strokeWidth={1.75} /> Los avisos están bloqueados
        </p>
        <p className="text-texto-suave">
          Se rechazaron antes. Para activarlos ve a los Ajustes del teléfono →
          Notificaciones → Casa de Fe, y permite las notificaciones.
        </p>
      </div>
    );

  if (estado === "activo")
    return (
      <div className="space-y-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-hecho">
          <BellRing size={18} strokeWidth={1.75} /> Avisos activados en este
          teléfono
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Boton
            type="button"
            variante="secundario"
            className="px-3"
            disabled={probado}
            onClick={async () => {
              setProbado(true);
              await avisoDePrueba();
            }}
          >
            {probado ? "Enviado" : "Probar aviso"}
          </Boton>
          <Boton
            type="button"
            variante="suave"
            className="px-3"
            disabled={ocupado}
            onClick={desactivar}
          >
            Desactivar
          </Boton>
        </div>
      </div>
    );

  return (
    <div className="space-y-3">
      <p className="text-sm text-texto-suave">
        Recibe un aviso cuando te asignen una tarea o revisen tu diseño.
      </p>
      {fallo && (
        <p role="alert" className="text-sm text-pendiente">
          No se pudieron activar los avisos. Revisa tu conexión e intenta de
          nuevo.
        </p>
      )}
      <Boton type="button" anchoCompleto disabled={ocupado} onClick={activar}>
        <Bell size={18} strokeWidth={1.75} />{" "}
        {ocupado ? "Activando…" : "Activar avisos"}
      </Boton>
    </div>
  );
}

/** Invitación pequeña en el Inicio, solo si los avisos están apagados. */
export function InvitacionAvisos() {
  const { estado, ocupado, activar } = useAvisos();
  const [cerrada, setCerrada] = useState(true);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leer la preferencia guardada
      setCerrada(localStorage.getItem("cdf-invitacion-avisos") === "no");
    } catch {
      setCerrada(false);
    }
  }, []);

  if (cerrada || (estado !== "apagado" && estado !== "instalar-iphone"))
    return null;

  const cerrar = () => {
    setCerrada(true);
    try {
      localStorage.setItem("cdf-invitacion-avisos", "no");
    } catch {}
  };

  return (
    <div className="relative flex items-center gap-3 rounded-tarjeta border border-dorado-linea/40 bg-dorado-suave p-3 pr-10">
      <Bell size={22} strokeWidth={1.75} className="shrink-0 text-dorado" />
      <div className="flex-1 space-y-2 text-sm">
        <p className="font-semibold">Activa los avisos</p>
        <p className="text-xs text-texto-suave">
          {estado === "instalar-iphone"
            ? "En iPhone, primero instala la app (Compartir → Añadir a pantalla de inicio)."
            : "Así te enteras cuando te asignen una tarea."}
        </p>
        {estado === "apagado" && (
          <Boton
            type="button"
            className="min-h-10 px-4 text-sm"
            disabled={ocupado}
            onClick={activar}
          >
            {ocupado ? "Activando…" : "Activar"}
          </Boton>
        )}
      </div>
      <button
        type="button"
        onClick={cerrar}
        aria-label="Ahora no"
        className="absolute top-1 right-1 grid size-10 place-items-center text-texto-suave"
      >
        <X size={18} strokeWidth={1.75} />
      </button>
    </div>
  );
}

/** Cerrar sesión: antes, este teléfono deja de recibir los avisos de esta persona. */
export function BotonSalir({ salir }: { salir: () => Promise<void> }) {
  const [saliendo, setSaliendo] = useState(false);
  return (
    <Boton
      type="button"
      variante="secundario"
      anchoCompleto
      disabled={saliendo}
      onClick={async () => {
        setSaliendo(true);
        try {
          if ("serviceWorker" in navigator && "PushManager" in window) {
            const sub = await suscripcionActual();
            if (sub) {
              await quitarSuscripcion(sub.endpoint);
              await sub.unsubscribe();
            }
          }
        } catch {}
        await salir();
      }}
    >
      <LogOut size={18} strokeWidth={1.75} />{" "}
      {saliendo ? "Saliendo…" : "Cerrar sesión"}
    </Boton>
  );
}
