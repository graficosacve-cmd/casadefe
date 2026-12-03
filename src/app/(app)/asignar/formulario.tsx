"use client";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import {
  Bell,
  Camera,
  Church,
  Ellipsis,
  HandHelping,
  Monitor,
  NotebookPen,
  Send,
  Smartphone,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { Aviso, Boton, Campo, claseCampo, Tarjeta } from "@/components/ui";
import { FORMATOS, type Formato } from "@/lib/formatos";
import { fechaCorta } from "@/lib/fechas";
import {
  MOMENTOS,
  paraTerminar,
  textoAvisoNuevaTarea,
  TIPOS_SERVICIO,
  type Categoria,
  type Momento,
  type TipoServicio,
} from "@/lib/tareas";
import { asignarTarea } from "./acciones";
import { BotonWhatsApp } from "@/components/whatsapp";

type Culto = { id: string; fecha: string; titulo: string };
type Persona = { id: string; nombre: string; area: string | null };

const ICONOS: Record<TipoServicio, LucideIcon> = {
  protocolo: HandHelping,
  pantalla: Monitor,
  fotos: Camera,
  video: Video,
  anotaciones: NotebookPen,
  otra: Ellipsis,
};

const COLOR_FORMATO: Record<Formato, { activo: string; inactivo: string }> = {
  reel: { activo: "bg-reel text-white border-reel", inactivo: "text-reel" },
  historia: {
    activo: "bg-historia text-white border-historia",
    inactivo: "text-historia",
  },
  post: {
    activo: "bg-post-suave text-post border-post",
    inactivo: "text-post",
  },
  carrusel: {
    activo: "bg-carrusel-suave text-carrusel border-carrusel",
    inactivo: "text-carrusel",
  },
};

export function FormularioAsignar(props: {
  cultos: Culto[];
  personas: Persona[];
  cultoInicial: string;
}) {
  const [estado, accion, enviando] = useActionState(asignarTarea, null);
  // El culto elegido se conserva al asignar otra tarea seguida.
  const [culto, setCulto] = useState(props.cultoInicial);

  // Al asignar, sube al inicio para que se vea el mensaje y el botón de WhatsApp.
  useEffect(() => {
    if (estado?.clave) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [estado?.clave]);

  return (
    <form action={accion} className="space-y-5">
      {estado?.ok && (
        <div className="space-y-2">
          <Aviso tipo="ok">{estado.ok} Puedes asignar otra.</Aviso>
          {estado.whatsapp && (
            <BotonWhatsApp
              enlace={estado.whatsapp}
              texto="Avisar también por WhatsApp"
            />
          )}
        </div>
      )}
      {/* Al guardar, "clave" cambia y los campos vuelven a empezar. */}
      <Campos
        key={estado?.clave ?? 0}
        {...props}
        culto={culto}
        setCulto={setCulto}
        error={estado?.error}
        enviando={enviando}
      />
    </form>
  );
}

function Campos({
  cultos,
  personas,
  culto,
  setCulto,
  error,
  enviando,
}: {
  cultos: Culto[];
  personas: Persona[];
  culto: string;
  setCulto: (id: string) => void;
  error?: string;
  enviando: boolean;
}) {
  const [categoria, setCategoria] = useState<Categoria>("redes");
  const [formato, setFormato] = useState<Formato>("post");
  const [tipo, setTipo] = useState<TipoServicio>("fotos");
  const [momento, setMomento] = useState<Momento>("despues");
  const [paraTodos, setParaTodos] = useState(false);
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [titulo, setTitulo] = useState("");
  const [nota, setNota] = useState(""); // controlado: así no se borra si hay un error

  const cultoElegido = cultos.find((c) => c.id === culto) ?? cultos[0];
  const esRedes = categoria === "redes";

  function cambiarCategoria(c: Categoria) {
    setCategoria(c);
    // Lo normal: el servicio es antes y durante; las redes, después.
    setMomento(c === "redes" ? "despues" : "antes");
  }

  function alternar(id: string) {
    setElegidos((l) =>
      l.includes(id) ? l.filter((x) => x !== id) : [...l, id],
    );
  }

  const destinatarios = paraTodos
    ? "todo el equipo"
    : elegidos.length === 0
      ? null
      : personas
          .filter((p) => elegidos.includes(p.id))
          .map((p) => p.nombre)
          .join(", ");

  const aviso = textoAvisoNuevaTarea({
    categoria,
    tipo: esRedes ? null : tipo,
    formato: esRedes ? formato : null,
    titulo: titulo.trim(),
    momento,
    fechaCulto: cultoElegido.fecha,
  });

  return (
    <>
      {/* Valores que viajan al servidor */}
      <input type="hidden" name="categoria" value={categoria} />
      <input type="hidden" name="momento" value={momento} />
      {esRedes ? (
        <input type="hidden" name="formato" value={formato} />
      ) : (
        <input type="hidden" name="tipo" value={tipo} />
      )}
      {paraTodos && <input type="hidden" name="para_todos" value="si" />}

      <Seccion titulo="Tipo de tarea">
        <div className="grid grid-cols-2 gap-2">
          <BotonOpcion
            activo={esRedes}
            onClick={() => cambiarCategoria("redes")}
            icono={Smartphone}
            texto="Redes sociales"
          />
          <BotonOpcion
            activo={!esRedes}
            onClick={() => cambiarCategoria("servicio")}
            icono={Church}
            texto="Servicio en el culto"
          />
        </div>
      </Seccion>

      {esRedes ? (
        <Seccion titulo="Formato">
          <div className="grid grid-cols-4 gap-2">
            {(Object.keys(FORMATOS) as Formato[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={formato === f}
                onClick={() => setFormato(f)}
                className={`min-h-11 rounded-boton border text-[13px] font-semibold ${
                  formato === f
                    ? COLOR_FORMATO[f].activo
                    : `border-borde bg-tarjeta ${COLOR_FORMATO[f].inactivo}`
                }`}
              >
                {FORMATOS[f].nombre}
              </button>
            ))}
          </div>
          <p className="rounded-boton bg-dorado-suave px-3 py-2.5 text-xs text-texto">
            <span className="font-semibold">
              {FORMATOS[formato].medida} ({FORMATOS[formato].proporcion})
            </span>{" "}
            · {FORMATOS[formato].consejo}
          </p>
        </Seccion>
      ) : (
        <Seccion titulo="Tarea">
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(TIPOS_SERVICIO) as TipoServicio[]).map((t) => (
              <BotonOpcion
                key={t}
                activo={tipo === t}
                onClick={() => setTipo(t)}
                icono={ICONOS[t]}
                texto={TIPOS_SERVICIO[t].nombre}
              />
            ))}
          </div>
        </Seccion>
      )}

      <Seccion titulo="¿Cuándo?">
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(MOMENTOS) as Momento[]).map((m) => (
            <BotonOpcion
              key={m}
              activo={momento === m}
              onClick={() => setMomento(m)}
              texto={
                m === "antes" ? "Antes y durante el culto" : "Después del culto"
              }
            />
          ))}
        </div>
      </Seccion>

      <Campo etiqueta="Culto">
        <select
          name="culto"
          value={culto}
          onChange={(e) => setCulto(e.target.value)}
          className={claseCampo}
        >
          {cultos.map((c) => (
            <option key={c.id} value={c.id}>
              {fechaCorta(c.fecha)} · {c.titulo}
            </option>
          ))}
        </select>
      </Campo>

      <Seccion titulo="¿A quién?">
        <button
          type="button"
          aria-pressed={paraTodos}
          onClick={() => setParaTodos((v) => !v)}
          className={`flex min-h-12 w-full items-center gap-3 rounded-boton border px-3 text-left ${
            paraTodos
              ? "border-vino bg-vino-suave text-vino"
              : "border-borde bg-tarjeta"
          }`}
        >
          <Users size={20} strokeWidth={1.75} />
          <span>
            <span className="block text-sm font-semibold">Todo el equipo</span>
            <span className="block text-[11px] text-texto-suave">
              Le aparece a todos; la primera persona que la termine la cierra.
            </span>
          </span>
        </button>
        {!paraTodos && (
          <div className="grid grid-cols-2 gap-2">
            {personas.map((p) => {
              const activo = elegidos.includes(p.id);
              return (
                <label
                  key={p.id}
                  className={`flex min-h-12 cursor-pointer flex-col justify-center rounded-boton border px-3 py-1.5 ${
                    activo
                      ? "border-vino bg-vino-suave text-vino"
                      : "border-borde bg-tarjeta"
                  }`}
                >
                  <input
                    type="checkbox"
                    name="asignados"
                    value={p.id}
                    checked={activo}
                    onChange={() => alternar(p.id)}
                    className="sr-only"
                  />
                  <span className="text-sm font-semibold leading-tight">
                    {p.nombre}
                  </span>
                  {p.area && (
                    <span className="text-[11px] leading-tight text-texto-suave">
                      {p.area}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        )}
      </Seccion>

      <Campo
        etiqueta={!esRedes && tipo === "otra" ? "Título" : "Título (opcional)"}
        ayuda={esRedes ? "Ej.: «Invitación al culto de jóvenes»" : undefined}
      >
        <input
          name="titulo"
          maxLength={80}
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          required={!esRedes && tipo === "otra"}
          className={claseCampo}
        />
      </Campo>

      <Campo
        etiqueta="Nota (opcional)"
        ayuda="Instrucciones o detalles para quien la hace."
      >
        <textarea
          name="nota"
          maxLength={400}
          rows={3}
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          className={`${claseCampo} py-2.5`}
        />
      </Campo>

      <p className="text-sm">
        <span className="font-semibold text-dorado">
          Para terminarla debe:{" "}
        </span>
        {paraTerminar(
          categoria,
          esRedes ? null : tipo,
          esRedes ? formato : null,
        )}
      </p>

      <Tarjeta className="space-y-2 bg-dorado-suave/40">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-dorado">
          <Bell size={14} strokeWidth={1.75} /> Vista previa del aviso
        </p>
        <p className="text-sm">
          <span className="font-semibold">Casa de Fe · </span>
          {aviso}
        </p>
        <p className="text-xs text-texto-suave">
          {destinatarios
            ? `Le llegará a: ${destinatarios}`
            : "Elige a quién se lo asignas."}
        </p>
      </Tarjeta>

      {error && <Aviso tipo="error">{error}</Aviso>}
      <Boton type="submit" anchoCompleto disabled={enviando}>
        <Send size={18} strokeWidth={1.75} />{" "}
        {enviando ? "Asignando…" : "Asignar y avisar"}
      </Boton>
    </>
  );
}

function Seccion({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-semibold">{titulo}</legend>
      {children}
    </fieldset>
  );
}

function BotonOpcion({
  activo,
  onClick,
  icono: Icono,
  texto,
}: {
  activo: boolean;
  onClick: () => void;
  icono?: LucideIcon;
  texto: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={`flex min-h-12 items-center gap-2 rounded-boton border px-3 text-left text-sm font-semibold leading-tight ${
        activo
          ? "border-vino bg-vino-suave text-vino"
          : "border-borde bg-tarjeta text-texto"
      }`}
    >
      {Icono && <Icono size={18} strokeWidth={1.75} className="shrink-0" />}
      {texto}
    </button>
  );
}
