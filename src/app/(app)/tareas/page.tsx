import Link from "next/link";
import { exigirUsuario } from "@/lib/sesion";
import { tareasDe, type Tarea } from "@/lib/consultas-tareas";
import { fechaCorta } from "@/lib/fechas";
import { Tarjeta } from "@/components/ui";
import { TarjetaTarea } from "@/components/tarjeta-tarea";

const FILTROS = [
  ["mias", "Mías"],
  ["equipo", "Del equipo"],
  ["todas", "Todas"],
] as const;
type Filtro = (typeof FILTROS)[number][0];

export default async function Tareas({ searchParams }: PageProps<"/tareas">) {
  const yo = await exigirUsuario();
  const { ver } = await searchParams;
  const filtro: Filtro = ver === "mias" || ver === "equipo" ? ver : "todas";

  const todas = await tareasDe(yo);
  const visibles = todas.filter((t) =>
    filtro === "mias" ? t.mia : filtro === "equipo" ? !t.mia : true,
  );

  // Grupos: "Antes y durante el culto · dom 6 dic", "Después del culto · dom 6 dic"
  const grupos = new Map<
    string,
    { titulo: string; culto: string; tareas: Tarea[] }
  >();
  for (const t of visibles) {
    const clave = `${t.culto.id}-${t.momento}`;
    if (!grupos.has(clave))
      grupos.set(clave, {
        titulo: `${t.momento === "antes" ? "Antes y durante el culto" : "Después del culto"} · ${fechaCorta(t.culto.fecha)}`,
        culto: t.culto.titulo,
        tareas: [],
      });
    grupos.get(clave)!.tareas.push(t);
  }

  return (
    <main className="mx-auto w-full max-w-md space-y-5 px-4 pt-6">
      <h1 className="text-3xl text-vino">Tareas</h1>

      <nav
        aria-label="Filtrar tareas"
        className="grid grid-cols-3 gap-1 rounded-boton border border-borde bg-tarjeta p-1"
      >
        {FILTROS.map(([valor, nombre]) => (
          <Link
            key={valor}
            href={valor === "todas" ? "/tareas" : `/tareas?ver=${valor}`}
            aria-current={filtro === valor ? "page" : undefined}
            className={`flex min-h-10 items-center justify-center rounded-[10px] text-sm font-semibold ${
              filtro === valor ? "bg-vino text-white" : "text-texto-suave"
            }`}
          >
            {nombre}
          </Link>
        ))}
      </nav>

      {grupos.size === 0 && (
        <Tarjeta className="text-center text-sm text-texto-suave">
          {filtro === "mias"
            ? "No tienes tareas asignadas por ahora."
            : filtro === "equipo"
              ? "No hay tareas para todo el equipo por ahora."
              : "No hay tareas por ahora."}
        </Tarjeta>
      )}

      {[...grupos.values()].map((g) => (
        <section key={g.titulo + g.culto} className="space-y-3">
          <div>
            <h2 className="text-xl leading-tight text-vino">{g.titulo}</h2>
            <p className="text-xs text-texto-suave">{g.culto}</p>
            <hr className="mt-2 h-px border-0 bg-dorado-linea/60" />
          </div>
          {g.tareas.map((t) => (
            <TarjetaTarea key={t.id} tarea={t} />
          ))}
        </section>
      ))}
    </main>
  );
}
