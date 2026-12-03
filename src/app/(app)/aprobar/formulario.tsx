"use client";
import { useActionState, useState } from "react";
import { Check, MessageSquareWarning } from "lucide-react";
import { Aviso, Boton, claseCampo } from "@/components/ui";
import { revisarDiseno } from "./acciones";

export function FormularioRevision({
  tareaId,
  entregaId,
  autor,
}: {
  tareaId: string;
  entregaId: string;
  autor: string;
}) {
  const [estado, accion, enviando] = useActionState(revisarDiseno, null);
  // Controlado: así el comentario no se borra si hay un error.
  const [comentario, setComentario] = useState("");

  return (
    <form action={accion} className="space-y-3">
      <input type="hidden" name="tarea" value={tareaId} />
      <input type="hidden" name="entrega" value={entregaId} />
      <label className="block space-y-1.5">
        <span className="block text-sm font-semibold">
          Comentario para {autor}
        </span>
        <textarea
          name="comentario"
          rows={3}
          maxLength={1000}
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          placeholder="Opcional al aprobar. Obligatorio si pides cambios."
          className={`${claseCampo} py-2.5`}
        />
      </label>
      {estado?.error && <Aviso tipo="error">{estado.error}</Aviso>}
      <div className="grid grid-cols-2 gap-2">
        <Boton
          type="submit"
          name="decision"
          value="cambios_pedidos"
          variante="secundario"
          disabled={enviando}
          className="px-3 whitespace-nowrap"
        >
          <MessageSquareWarning size={18} strokeWidth={1.75} />
          Pedir cambios
        </Boton>
        <Boton
          type="submit"
          name="decision"
          value="aprobada"
          disabled={enviando}
          className="px-3 whitespace-nowrap"
        >
          <Check size={18} strokeWidth={2} />
          {enviando ? "Guardando…" : "Aprobar"}
        </Boton>
      </div>
    </form>
  );
}
