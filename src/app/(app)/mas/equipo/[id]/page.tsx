import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { exigirLider } from "@/lib/sesion";
import { db } from "@/lib/supabase";
import { sigueBloqueado } from "@/lib/fechas";
import { Encabezado } from "@/components/encabezado";
import { Aviso, Etiqueta, LineaDorada, Tarjeta } from "@/components/ui";
import {
  FormularioActivo,
  FormularioDatos,
  FormularioPin,
} from "../formularios";

export default async function EditarPersona({
  params,
}: PageProps<"/mas/equipo/[id]">) {
  const yo = await exigirLider();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data: p } = await db()
    .from("usuarios")
    .select("id, nombre, rol, area, activo, bloqueado_hasta")
    .eq("id", id)
    .eq("iglesia_id", yo.iglesia_id) // solo personas de mi iglesia
    .maybeSingle();
  if (!p) notFound();

  const bloqueado = sigueBloqueado(p.bloqueado_hasta);
  const soyYo = p.id === yo.id;

  return (
    <main className="mx-auto w-full max-w-md space-y-6 px-4 pt-6">
      <Encabezado titulo={p.nombre} volver="/mas/equipo" textoVolver="Equipo" />
      <div className="-mt-3 flex flex-wrap gap-2">
        <Etiqueta tono={p.rol === "lider" ? "vino" : "dorado"}>
          {p.rol === "lider" ? "Líder" : "Miembro"}
        </Etiqueta>
        {!p.activo && <Etiqueta tono="neutro">Desactivado</Etiqueta>}
        {soyYo && <Etiqueta tono="neutro">Eres tú</Etiqueta>}
      </div>

      {bloqueado && (
        <Aviso tipo="error">
          <Lock
            size={14}
            strokeWidth={2}
            className="mr-1 inline align-[-2px]"
            aria-hidden
          />
          Está bloqueado por intentos fallidos. Cambiarle el PIN lo desbloquea.
        </Aviso>
      )}

      <Tarjeta>
        <FormularioDatos persona={p} />
      </Tarjeta>

      <section className="space-y-2">
        <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.15em] text-dorado">
          Cambiar PIN
        </h2>
        <Tarjeta>
          <FormularioPin id={p.id} />
        </Tarjeta>
      </section>

      {!soyYo && (
        <>
          <LineaDorada />
          <section className="space-y-2 pb-4">
            <p className="px-1 text-sm text-texto-suave">
              {p.activo
                ? "Al desactivarla ya no aparece al entrar ni puede usar la app. Sus tareas y entregas se conservan."
                : "Al activarla podrá volver a entrar con su nombre y PIN."}
            </p>
            <FormularioActivo id={p.id} activo={p.activo} nombre={p.nombre} />
          </section>
        </>
      )}
    </main>
  );
}
