import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";
import { exigirUsuario } from "@/lib/sesion";
import { proximoCulto, tareasDe } from "@/lib/consultas-tareas";
import { fechaLarga, haceMenosDe } from "@/lib/fechas";
import { estaTerminada, necesitaAccion } from "@/lib/tareas";
import { LineaDorada, Saludo, Tarjeta } from "@/components/ui";
import { TarjetaTarea } from "@/components/tarjeta-tarea";
import { InvitacionAvisos } from "@/components/avisos";

import { InicioLider } from "./inicio-lider";

// Inicio: el líder ve el avance del equipo; el miembro, sus tareas.
export default async function Inicio({ searchParams }: PageProps<"/inicio">) {
  const yo = await exigirUsuario();
  if (yo.rol === "lider") {
    const { culto } = await searchParams;
    return (
      <InicioLider
        yo={yo}
        cultoElegido={typeof culto === "string" ? culto : undefined}
      />
    );
  }
  const [tareas, culto] = await Promise.all([
    tareasDe(yo),
    proximoCulto(yo.iglesia_id),
  ]);

  // En Inicio: lo que falta (pendientes, cambios pedidos, en revisión) y lo
  // terminado en las últimas 12 horas, para ver el botón en verde.
  const activas = tareas.filter(
    (t) => !estaTerminada(t.estado) || haceMenosDe(12, t.completada_en),
  );
  const mias = activas.filter((t) => t.mia);
  const delEquipo = activas.filter((t) => !t.mia);
  const porHacerMias = mias.filter((t) => necesitaAccion(t.estado)).length;
  const porHacerEquipo = delEquipo.filter((t) =>
    necesitaAccion(t.estado),
  ).length;

  return (
    <main className="mx-auto w-full max-w-md space-y-6 px-4 pt-10">
      <header className="space-y-1">
        <Saludo className="pt-2">Bendiciones,</Saludo>
        <h1 className="text-4xl">{yo.nombre}</h1>
        <p className="pt-1 text-sm text-texto-suave">
          {resumen(porHacerMias, porHacerEquipo)}
        </p>
      </header>

      <InvitacionAvisos />

      {culto && (
        <Link href="/tareas" className="block">
          <Tarjeta className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-vino-suave text-vino">
              <CalendarDays size={20} strokeWidth={1.75} />
            </span>
            <span className="flex-1">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-dorado">
                Próximo culto
              </span>
              <span className="block font-semibold">
                {fechaLarga(culto.fecha)}
              </span>
              <span className="block text-xs text-texto-suave">
                {culto.titulo}
              </span>
            </span>
            <ChevronRight
              size={18}
              strokeWidth={1.75}
              className="text-texto-suave"
            />
          </Tarjeta>
        </Link>
      )}

      <LineaDorada />

      <section className="space-y-3">
        <h2 className="text-2xl text-vino">Tus tareas</h2>
        {porHacerMias === 0 && (
          <Tarjeta className="text-center">
            <p className="font-titulo text-2xl text-vino">Estás al día</p>
            <p className="text-sm text-texto-suave">
              No tienes tareas propias pendientes.
            </p>
          </Tarjeta>
        )}
        {[...mias, ...delEquipo].map((t) => (
          <TarjetaTarea key={t.id} tarea={t} mostrarCulto />
        ))}
        {tareas.length > 0 && (
          <Link
            href="/tareas"
            className="flex min-h-11 items-center justify-center gap-1 text-sm font-semibold text-vino"
          >
            Ver todas las tareas <ChevronRight size={16} strokeWidth={1.75} />
          </Link>
        )}
      </section>
    </main>
  );
}

/** "Tienes 2 tareas tuyas y 1 del equipo." */
function resumen(mias: number, equipo: number) {
  const n = (x: number, una: string, varias: string) =>
    `${x} ${x === 1 ? una : varias}`;
  if (mias === 0 && equipo === 0)
    return "No hay tareas pendientes. ¡Gracias por servir!";
  if (mias === 0)
    return `Estás al día. Hay ${n(equipo, "tarea", "tareas")} del equipo.`;
  if (equipo === 0) return `Tienes ${n(mias, "tarea tuya", "tareas tuyas")}.`;
  return `Tienes ${n(mias, "tarea tuya", "tareas tuyas")} y ${equipo} del equipo.`;
}
