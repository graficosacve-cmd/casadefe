import Link from "next/link";
import { ChevronRight, Lock, UserPlus } from "lucide-react";
import { exigirLider } from "@/lib/sesion";
import { db } from "@/lib/supabase";
import { sigueBloqueado } from "@/lib/fechas";
import { Aviso, Etiqueta, Tarjeta } from "@/components/ui";
import { Encabezado } from "@/components/encabezado";

type Persona = {
  id: string;
  nombre: string;
  rol: "miembro" | "lider";
  area: string | null;
  activo: boolean;
  bloqueado_hasta: string | null;
};

export default async function Equipo({
  searchParams,
}: PageProps<"/mas/equipo">) {
  const yo = await exigirLider();
  const { ok } = await searchParams;
  const { data } = await db()
    .from("usuarios")
    .select("id, nombre, rol, area, activo, bloqueado_hasta")
    .eq("iglesia_id", yo.iglesia_id)
    .order("nombre");
  const personas = (data ?? []) as Persona[];
  const activas = personas.filter((p) => p.activo);
  const inactivas = personas.filter((p) => !p.activo);

  return (
    <main className="mx-auto w-full max-w-md space-y-5 px-4 pt-6">
      <Encabezado titulo="Equipo" volver="/mas" textoVolver="Más" />
      {ok === "agregada" && (
        <Aviso tipo="ok">
          Persona agregada. Ya puede entrar con su nombre y PIN.
        </Aviso>
      )}

      <Link
        href="/mas/equipo/nueva"
        className="flex min-h-12 items-center justify-center gap-2 rounded-boton bg-vino px-5 text-[15px] font-semibold text-white active:bg-vino-oscuro"
      >
        <UserPlus size={18} strokeWidth={1.75} /> Agregar persona
      </Link>

      <section className="space-y-2">
        <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.15em] text-dorado">
          Activos · {activas.length}
        </h2>
        <Lista personas={activas} />
      </section>

      {inactivas.length > 0 && (
        <section className="space-y-2">
          <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.15em] text-dorado">
            Desactivados · {inactivas.length}
          </h2>
          <Lista personas={inactivas} />
        </section>
      )}
    </main>
  );
}

function Lista({ personas }: { personas: Persona[] }) {
  return (
    <Tarjeta className="divide-y divide-borde p-0">
      {personas.map((p) => (
        <Link
          key={p.id}
          href={`/mas/equipo/${p.id}`}
          className={`flex min-h-15 items-center gap-3 px-4 py-2.5 active:bg-vino-suave ${p.activo ? "" : "opacity-60"}`}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-vino-suave font-titulo text-lg font-semibold text-vino">
            {p.nombre.charAt(0)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{p.nombre}</span>
            <span className="flex items-center gap-1.5 text-xs text-texto-suave">
              {p.area ?? "Sin área"}
              {sigueBloqueado(p.bloqueado_hasta) && (
                <span className="inline-flex items-center gap-0.5 text-pendiente">
                  <Lock size={12} strokeWidth={2} aria-hidden /> Bloqueado
                </span>
              )}
            </span>
          </span>
          {p.rol === "lider" && <Etiqueta>Líder</Etiqueta>}
          <ChevronRight
            size={18}
            strokeWidth={1.6}
            className="text-dorado-linea"
            aria-hidden
          />
        </Link>
      ))}
    </Tarjeta>
  );
}
