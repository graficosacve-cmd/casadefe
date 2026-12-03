import Link from "next/link";
import { exigirLider } from "@/lib/sesion";
import { db } from "@/lib/supabase";
import { hoy } from "@/lib/fechas";
import { Tarjeta } from "@/components/ui";
import { FormularioAsignar } from "./formulario";

// Solo líderes: asignar una tarea a una persona, a varias o a todo el equipo.
export default async function Asignar({
  searchParams,
}: PageProps<"/asignar">) {
  const yo = await exigirLider();
  const { culto } = await searchParams;

  const [{ data: cultos }, { data: personas }] = await Promise.all([
    db()
      .from("cultos")
      .select("id, fecha, titulo")
      .eq("iglesia_id", yo.iglesia_id)
      .gte("fecha", hoy())
      .order("fecha")
      .limit(8),
    db()
      .from("usuarios")
      .select("id, nombre, area")
      .eq("iglesia_id", yo.iglesia_id)
      .eq("activo", true)
      .order("nombre"),
  ]);

  return (
    <main className="mx-auto w-full max-w-md space-y-5 px-4 pt-6">
      <header>
        <h1 className="text-3xl text-vino">Asignar tarea</h1>
        <p className="text-sm text-texto-suave">
          Elige qué hay que hacer, cuándo y a quién.
        </p>
      </header>

      {!cultos || cultos.length === 0 ? (
        <Tarjeta className="space-y-3 text-center">
          <p className="text-sm text-texto-suave">
            Primero crea un culto: las tareas siempre pertenecen a un culto.
          </p>
          <Link
            href="/mas/cultos"
            className="inline-flex min-h-11 items-center justify-center rounded-boton bg-vino px-5 text-[15px] font-semibold text-white"
          >
            Crear culto
          </Link>
        </Tarjeta>
      ) : (
        <FormularioAsignar
          cultos={cultos}
          personas={personas ?? []}
          cultoInicial={
            typeof culto === "string" && cultos.some((c) => c.id === culto)
              ? culto
              : cultos[0].id
          }
        />
      )}
    </main>
  );
}
