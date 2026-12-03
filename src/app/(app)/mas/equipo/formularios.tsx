"use client";
// Formularios de Equipo (agregar persona, editar datos, cambiar PIN, activar/desactivar).
import { useActionState, useState } from "react";
import { KeyRound, UserCheck, UserMinus, UserPlus } from "lucide-react";
import { Aviso, Boton, Campo, claseCampo } from "@/components/ui";
import {
  agregarPersona,
  cambiarActivo,
  cambiarPin,
  guardarDatos,
  type Estado,
} from "../acciones-lider";

/* Selector Miembro / Líder */
function SelectorRol({ inicial = "miembro" }: { inicial?: string }) {
  const [rol, setRol] = useState(inicial);
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-semibold">Rol</legend>
      <div className="grid grid-cols-2 gap-2">
        {[
          ["miembro", "Miembro", "Ve y completa sus tareas"],
          ["lider", "Líder", "Asigna, aprueba y administra"],
        ].map(([valor, nombre, detalle]) => (
          <label
            key={valor}
            className={`flex min-h-14 cursor-pointer flex-col justify-center rounded-boton border px-3 py-2 ${
              rol === valor
                ? "border-vino bg-vino-suave text-vino"
                : "border-borde bg-tarjeta"
            }`}
          >
            <input
              type="radio"
              name="rol"
              value={valor}
              checked={rol === valor}
              onChange={() => setRol(valor)}
              className="sr-only"
            />
            <span className="text-sm font-semibold">{nombre}</span>
            <span className="text-[11px] text-texto-suave">{detalle}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* Campo de PIN: solo 4 números */
function CampoPin({ etiqueta }: { etiqueta: string }) {
  return (
    <Campo
      etiqueta={etiqueta}
      ayuda="4 números. Compártelo en persona con quien lo va a usar."
    >
      <input
        name="pin"
        inputMode="numeric"
        pattern="[0-9]{4}"
        maxLength={4}
        autoComplete="off"
        required
        placeholder="••••"
        className={`${claseCampo} tracking-[0.5em]`}
      />
    </Campo>
  );
}

function Mensaje({ estado }: { estado: Estado }) {
  if (estado?.error) return <Aviso tipo="error">{estado.error}</Aviso>;
  if (estado?.ok) return <Aviso tipo="ok">{estado.ok}</Aviso>;
  return null;
}

export function FormularioNuevaPersona() {
  const [estado, accion, enviando] = useActionState(agregarPersona, null);
  return (
    <form action={accion} className="space-y-4">
      <Campo
        etiqueta="Nombre"
        ayuda="Así lo buscará al entrar. Si hay dos iguales, agrega el apellido."
      >
        <input
          name="nombre"
          required
          minLength={2}
          maxLength={60}
          autoCapitalize="words"
          className={claseCampo}
        />
      </Campo>
      <Campo etiqueta="Área (opcional)">
        <input
          name="area"
          maxLength={60}
          placeholder="Ej. Fotografía, Video, Diseño"
          className={claseCampo}
        />
      </Campo>
      <SelectorRol />
      <CampoPin etiqueta="PIN" />
      <Mensaje estado={estado} />
      <Boton type="submit" anchoCompleto disabled={enviando}>
        <UserPlus size={18} strokeWidth={1.75} />{" "}
        {enviando ? "Guardando…" : "Agregar persona"}
      </Boton>
    </form>
  );
}

export function FormularioDatos({
  persona,
}: {
  persona: { id: string; nombre: string; area: string | null; rol: string };
}) {
  const [estado, accion, enviando] = useActionState(guardarDatos, null);
  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="id" value={persona.id} />
      <Campo etiqueta="Nombre">
        <input
          name="nombre"
          defaultValue={persona.nombre}
          required
          minLength={2}
          maxLength={60}
          className={claseCampo}
        />
      </Campo>
      <Campo etiqueta="Área (opcional)">
        <input
          name="area"
          defaultValue={persona.area ?? ""}
          maxLength={60}
          className={claseCampo}
        />
      </Campo>
      <SelectorRol inicial={persona.rol} />
      <Mensaje estado={estado} />
      <Boton type="submit" anchoCompleto disabled={enviando}>
        {enviando ? "Guardando…" : "Guardar cambios"}
      </Boton>
    </form>
  );
}

export function FormularioPin({ id }: { id: string }) {
  const [estado, accion, enviando] = useActionState(cambiarPin, null);
  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <CampoPin etiqueta="PIN nuevo" />
      <Mensaje estado={estado} />
      <Boton
        type="submit"
        variante="secundario"
        anchoCompleto
        disabled={enviando}
      >
        <KeyRound size={18} strokeWidth={1.75} />{" "}
        {enviando ? "Cambiando…" : "Cambiar PIN"}
      </Boton>
    </form>
  );
}

export function FormularioActivo({
  id,
  activo,
  nombre,
}: {
  id: string;
  activo: boolean;
  nombre: string;
}) {
  const [estado, accion, enviando] = useActionState(cambiarActivo, null);
  return (
    <form
      action={accion}
      onSubmit={(e) => {
        if (
          activo &&
          !confirm(`¿Desactivar a ${nombre}? Ya no podrá entrar a la app.`)
        )
          e.preventDefault();
      }}
      className="space-y-3"
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="activar" value={activo ? "no" : "si"} />
      <Mensaje estado={estado} />
      <Boton
        type="submit"
        variante="secundario"
        anchoCompleto
        disabled={enviando}
      >
        {activo ? (
          <>
            <UserMinus size={18} strokeWidth={1.75} /> Desactivar
          </>
        ) : (
          <>
            <UserCheck size={18} strokeWidth={1.75} /> Activar de nuevo
          </>
        )}
      </Boton>
    </form>
  );
}
