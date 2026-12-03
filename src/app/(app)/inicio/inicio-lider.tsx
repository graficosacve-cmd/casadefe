// Inicio del líder: avance del culto, accesos rápidos y cómo va el equipo.
import Link from "next/link";
import {
  CalendarPlus,
  ChevronRight,
  ListChecks,
  SquarePlus,
  BadgeCheck,
} from "lucide-react";
import type { Usuario } from "@/lib/sesion";
import { InvitacionAvisos } from "@/components/avisos";
import { db } from "@/lib/supabase";
import {
  cultosCercanos,
  tareasDelCulto,
  tareasDe,
  type Tarea,
} from "@/lib/consultas-tareas";
import { fechaCorta, fechaLarga, hoy } from "@/lib/fechas";
import {
  ESTADOS,
  estaTerminada,
  necesitaAccion,
  nombreTarea,
} from "@/lib/tareas";
import {
  BarraAvance,
  Etiqueta,
  EtiquetaFormato,
  LineaDorada,
  Saludo,
  Tarjeta,
} from "@/components/ui";

export async function InicioLider({
  yo,
  cultoElegido,
}: {
  yo: Usuario;
  cultoElegido?: string;
}) {
  const [cultos, misTareas, { count: porAprobar }] = await Promise.all([
    cultosCercanos(yo.iglesia_id),
    tareasDe(yo),
    db()
      .from("tareas")
      .select("id", { count: "exact", head: true })
      .eq("iglesia_id", yo.iglesia_id)
      .eq("estado", "en_revision"),
  ]);

  // Culto actual: el elegido; si no, el próximo (hoy o después); si no hay, el más reciente.
  const hoyISO = hoy();
  const culto =
    cultos.find((c) => c.id === cultoElegido) ??
    cultos.find((c) => c.fecha >= hoyISO) ??
    cultos.at(-1);
  const tareas = culto ? await tareasDelCulto(yo, culto.id) : [];
  const misPendientes = misTareas.filter(
    (t) => t.mia && necesitaAccion(t.estado),
  ).length;

  const avance = (momento: "antes" | "despues") => {
    const del = tareas.filter((t) => t.momento === momento);
    return {
      hechas: del.filter((t) => estaTerminada(t.estado)).length,
      total: del.length,
    };
  };
  const antes = avance("antes");
  const despues = avance("despues");

  return (
    <main className="mx-auto w-full max-w-md space-y-6 px-4 pt-10">
      <header className="space-y-1">
        <Etiqueta>Líder</Etiqueta>
        <Saludo className="pt-2">Bendiciones,</Saludo>
        <h1 className="text-4xl">{yo.nombre}</h1>
      </header>

      <InvitacionAvisos />

      {/* Accesos rápidos */}
      <div className="grid grid-cols-2 gap-3">
        <Acceso
          href="/asignar"
          icono={<SquarePlus size={22} strokeWidth={1.75} />}
          texto="Asignar tarea"
        />
        <Acceso
          href="/aprobar"
          icono={<BadgeCheck size={22} strokeWidth={1.75} />}
          texto={`Por aprobar · ${porAprobar ?? 0}`}
          resaltado={(porAprobar ?? 0) > 0}
        />
      </div>

      {misPendientes > 0 && (
        <Link
          href="/tareas?ver=mias"
          className="flex min-h-11 items-center gap-2 rounded-boton bg-vino-suave px-3 text-sm font-semibold text-vino"
        >
          <ListChecks size={18} strokeWidth={1.75} />
          <span className="flex-1">
            Tienes {misPendientes}{" "}
            {misPendientes === 1 ? "tarea tuya" : "tareas tuyas"}
          </span>
          <ChevronRight size={16} strokeWidth={1.75} />
        </Link>
      )}

      {!culto ? (
        <Tarjeta className="space-y-3 text-center">
          <p className="text-sm text-texto-suave">
            Todavía no hay cultos. Crea el primero para asignar tareas.
          </p>
          <Link
            href="/mas/cultos"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-boton bg-vino px-5 text-[15px] font-semibold text-white"
          >
            <CalendarPlus size={18} strokeWidth={1.75} /> Crear culto
          </Link>
        </Tarjeta>
      ) : (
        <>
          {/* Elegir otro culto cercano */}
          {cultos.length > 1 && (
            <nav
              aria-label="Elegir culto"
              className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
            >
              {cultos.map((c) => (
                <Link
                  key={c.id}
                  href={`/inicio?culto=${c.id}`}
                  aria-current={c.id === culto.id ? "true" : undefined}
                  className={`flex min-h-10 shrink-0 items-center rounded-full border px-3 text-xs font-semibold ${
                    c.id === culto.id
                      ? "border-vino bg-vino text-white"
                      : "border-borde text-texto-suave"
                  }`}
                >
                  {fechaCorta(c.fecha)}
                </Link>
              ))}
            </nav>
          )}

          <Tarjeta className="space-y-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-dorado">
                {culto.fecha === hoyISO
                  ? "Hoy"
                  : culto.fecha > hoyISO
                    ? "Próximo culto"
                    : "Culto pasado"}
              </p>
              <h2 className="text-2xl leading-tight">
                {fechaLarga(culto.fecha)}
              </h2>
              <p className="text-sm text-texto-suave">{culto.titulo}</p>
            </div>
            <LineaDorada />
            {tareas.length === 0 ? (
              <p className="text-sm text-texto-suave">
                Este culto todavía no tiene tareas.
              </p>
            ) : (
              <div className="space-y-4">
                <BarraAvance
                  titulo="Antes y durante"
                  hechas={antes.hechas}
                  total={antes.total}
                />
                <BarraAvance
                  titulo="Después"
                  hechas={despues.hechas}
                  total={despues.total}
                />
              </div>
            )}
            <Link
              href={`/asignar?culto=${culto.id}`}
              className="flex min-h-11 items-center justify-center gap-1 rounded-boton border border-vino/40 text-sm font-semibold text-vino"
            >
              Asignar tarea a este culto{" "}
              <ChevronRight size={16} strokeWidth={1.75} />
            </Link>
          </Tarjeta>

          <ComoVaElEquipo tareas={tareas} />
        </>
      )}
    </main>
  );
}

function Acceso({
  href,
  icono,
  texto,
  resaltado,
}: {
  href: string;
  icono: React.ReactNode;
  texto: string;
  resaltado?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex min-h-20 flex-col justify-between gap-2 rounded-tarjeta border p-3 shadow-suave ${
        resaltado
          ? "border-vino bg-vino text-white"
          : "border-borde bg-tarjeta text-vino"
      }`}
    >
      {icono}
      <span className="text-sm font-semibold">{texto}</span>
    </Link>
  );
}

/** Lista por persona: qué tarea tiene y en qué estado va. */
function ComoVaElEquipo({ tareas }: { tareas: Tarea[] }) {
  if (tareas.length === 0) return null;

  const grupos = new Map<string, Tarea[]>();
  for (const t of tareas) {
    const nombres = t.para_todos
      ? ["Todo el equipo"]
      : t.asignados.map((a) => a.nombre);
    for (const n of nombres) grupos.set(n, [...(grupos.get(n) ?? []), t]);
  }
  // Primero las personas con algo pendiente; "Todo el equipo" al final.
  const orden = [...grupos.entries()].sort(([a, ta], [b, tb]) => {
    if (a === "Todo el equipo") return 1;
    if (b === "Todo el equipo") return -1;
    const pa = ta.every((t) => estaTerminada(t.estado));
    const pb = tb.every((t) => estaTerminada(t.estado));
    return pa === pb ? a.localeCompare(b, "es") : pa ? 1 : -1;
  });

  return (
    <section className="space-y-3">
      <h2 className="text-2xl text-vino">Cómo va el equipo</h2>
      <Tarjeta className="divide-y divide-borde p-0">
        {orden.map(([nombre, lista]) => (
          <div key={nombre} className="space-y-2 px-4 py-3">
            <p className="text-sm font-semibold">{nombre}</p>
            <ul className="space-y-1.5">
              {lista.map((t) => {
                const e = ESTADOS[t.estado];
                return (
                  <li key={t.id}>
                    <Link
                      href={`/tareas/${t.id}`}
                      className="flex min-h-9 items-center gap-2 text-sm"
                    >
                      <span
                        className={`size-2 shrink-0 rounded-full ${
                          estaTerminada(t.estado)
                            ? "bg-hecho"
                            : t.estado === "en_revision"
                              ? "bg-dorado-linea"
                              : "bg-pendiente"
                        }`}
                        aria-hidden
                      />
                      <span className="flex-1 leading-tight text-texto-suave">
                        {nombreTarea(t)}
                      </span>
                      {t.formato && <EtiquetaFormato formato={t.formato} />}
                      <span
                        className={`shrink-0 text-xs font-semibold ${
                          e.tono === "hecho"
                            ? "text-hecho"
                            : e.tono === "pendiente"
                              ? "text-pendiente"
                              : e.tono === "dorado"
                                ? "text-dorado"
                                : "text-texto-suave"
                        }`}
                      >
                        {e.nombre}
                        {t.para_todos &&
                        estaTerminada(t.estado) &&
                        t.completadaPor
                          ? ` · ${t.completadaPor.split(" ")[0]}`
                          : ""}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </Tarjeta>
    </section>
  );
}
