import { exigirUsuario } from "@/lib/sesion";
import { Etiqueta, LineaDorada, Saludo, Tarjeta } from "@/components/ui";

// Inicio provisional. Las tareas del miembro llegan en la parte 9
// y el avance del equipo para el líder en la parte 13.
export default async function Inicio() {
  const yo = await exigirUsuario();

  return (
    <main className="mx-auto w-full max-w-md space-y-6 px-4 pt-10">
      <header className="space-y-1">
        {yo.rol === "lider" && <Etiqueta>Líder</Etiqueta>}
        <Saludo className="pt-2">Bendiciones,</Saludo>
        <h1 className="text-4xl">{yo.nombre}</h1>
      </header>
      <LineaDorada />
      <Tarjeta className="space-y-2 text-sm">
        <p className="font-semibold">En construcción</p>
        <p className="text-texto-suave">
          {yo.rol === "lider"
            ? "Aquí verás el avance del culto y cómo va el equipo (parte 13)."
            : "Aquí verás tus tareas y las del equipo (parte 9)."}
        </p>
      </Tarjeta>
    </main>
  );
}
