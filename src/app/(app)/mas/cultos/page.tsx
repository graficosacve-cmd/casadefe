import { exigirLider } from "@/lib/sesion";
import { db } from "@/lib/supabase";
import { fechaLarga, hoy } from "@/lib/fechas";
import { Encabezado } from "@/components/encabezado";
import { Tarjeta } from "@/components/ui";
import { FormularioCulto } from "./formulario";

export default async function Cultos() {
  const yo = await exigirLider();
  const hoyISO = hoy();

  const [{ data: proximos }, { data: pasados }] = await Promise.all([
    db()
      .from("cultos")
      .select("id, fecha, titulo, tareas(count)")
      .eq("iglesia_id", yo.iglesia_id)
      .gte("fecha", hoyISO)
      .order("fecha"),
    db()
      .from("cultos")
      .select("id, fecha, titulo, tareas(count)")
      .eq("iglesia_id", yo.iglesia_id)
      .lt("fecha", hoyISO)
      .order("fecha", { ascending: false })
      .limit(5),
  ]);

  // Próximo domingo (o hoy si es domingo), para proponerlo en el formulario
  const d = new Date(`${hoyISO}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  const proximoDomingo = d.toISOString().slice(0, 10);

  return (
    <main className="mx-auto w-full max-w-md space-y-6 px-4 pt-6">
      <Encabezado titulo="Cultos" volver="/mas" textoVolver="Más" />

      <Tarjeta>
        <FormularioCulto proximoDomingo={proximoDomingo} />
      </Tarjeta>

      <ListaCultos
        titulo="Próximos"
        cultos={proximos ?? []}
        vacio="No hay cultos próximos. Crea uno arriba."
      />
      {(pasados ?? []).length > 0 && (
        <ListaCultos titulo="Recientes" cultos={pasados ?? []} apagado />
      )}
    </main>
  );
}

type Culto = {
  id: string;
  fecha: string;
  titulo: string;
  tareas: { count: number }[];
};

function ListaCultos({
  titulo,
  cultos,
  vacio,
  apagado,
}: {
  titulo: string;
  cultos: Culto[];
  vacio?: string;
  apagado?: boolean;
}) {
  return (
    <section className="space-y-2">
      <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.15em] text-dorado">
        {titulo}
      </h2>
      {cultos.length === 0 ? (
        <p className="px-1 text-sm text-texto-suave">{vacio}</p>
      ) : (
        <Tarjeta
          className={`divide-y divide-borde p-0 ${apagado ? "opacity-70" : ""}`}
        >
          {cultos.map((c) => {
            const n = c.tareas?.[0]?.count ?? 0;
            return (
              <div
                key={c.id}
                className="flex min-h-15 items-center gap-3 px-4 py-2.5"
              >
                <span
                  className="w-1 self-stretch rounded-full bg-dorado-linea/70"
                  aria-hidden
                />
                <span className="flex-1">
                  <span className="block font-titulo text-lg font-semibold leading-tight">
                    {c.titulo}
                  </span>
                  <span className="block text-xs text-texto-suave">
                    {fechaLarga(c.fecha)}
                  </span>
                </span>
                <span className="text-xs text-texto-suave">
                  {n} {n === 1 ? "tarea" : "tareas"}
                </span>
              </div>
            );
          })}
        </Tarjeta>
      )}
    </section>
  );
}
