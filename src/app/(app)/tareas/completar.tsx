"use client";
// Botones y formularios para completar tareas de servicio.
import { useActionState, useState } from "react";
import { Check, Link2, RotateCcw, Send } from "lucide-react";
import { Aviso, Boton, Campo, claseCampo } from "@/components/ui";
import { completarTarea, deshacerTarea } from "./acciones";

/** Botón "Hecho" directo en la tarjeta (protocolo, pantalla, otra). */
export function BotonHechoRapido({ id }: { id: string }) {
  const [estado, accion, enviando] = useActionState(completarTarea, null);
  return (
    <form action={accion} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <Boton type="submit" anchoCompleto disabled={enviando}>
        <Check size={18} strokeWidth={2} /> {enviando ? "Guardando…" : "Hecho"}
      </Boton>
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
    </form>
  );
}

/** Formulario en el detalle de la tarea, según su tipo. */
export function FormularioCompletar({
  id,
  tipo,
  enlaceInicial,
}: {
  id: string;
  tipo: string;
  enlaceInicial: string | null;
}) {
  const [estado, accion, enviando] = useActionState(completarTarea, null);
  // Controlados: así lo escrito no se borra si hay un error.
  const [enlace, setEnlace] = useState(enlaceInicial ?? "");
  const [notas, setNotas] = useState("");

  const conEnlace = tipo === "fotos" || tipo === "video";
  const textoBoton =
    tipo === "fotos"
      ? "Marcar «Subidas»"
      : tipo === "video"
        ? "Marcar «Subido»"
        : tipo === "anotaciones"
          ? "Enviar notas"
          : "Hecho";

  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="id" value={id} />

      {conEnlace && (
        <Campo
          etiqueta="Enlace de Drive o Dropbox (opcional)"
          ayuda={`Sube ${tipo === "fotos" ? "las fotos" : "el video"} a Drive o Dropbox y pega aquí el enlace de la carpeta.`}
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
              placeholder="https://drive.google.com/…"
              value={enlace}
              onChange={(e) => setEnlace(e.target.value)}
              className={`${claseCampo} pl-10`}
            />
          </div>
        </Campo>
      )}

      {tipo === "anotaciones" && (
        <Campo
          etiqueta="Notas de la prédica"
          ayuda="Título, texto bíblico, puntos principales y frases que sirvan para redes."
        >
          <textarea
            name="notas"
            required
            minLength={10}
            rows={10}
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            className={`${claseCampo} py-2.5 leading-relaxed`}
          />
        </Campo>
      )}

      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      <Boton type="submit" anchoCompleto disabled={enviando}>
        {tipo === "anotaciones" ? (
          <Send size={18} strokeWidth={1.75} />
        ) : (
          <Check size={18} strokeWidth={2} />
        )}
        {enviando ? "Guardando…" : textoBoton}
      </Boton>
    </form>
  );
}

/** "Deshacer" por si se tocó "Hecho" por error. */
export function BotonDeshacer({ id }: { id: string }) {
  const [estado, accion, enviando] = useActionState(deshacerTarea, null);
  return (
    <form action={accion} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      <Boton type="submit" variante="suave" anchoCompleto disabled={enviando}>
        <RotateCcw size={16} strokeWidth={1.75} />
        {enviando ? "Deshaciendo…" : "Deshacer (la marqué por error)"}
      </Boton>
    </form>
  );
}
