import { exigirUsuario } from "@/lib/sesion";
import { salir } from "@/app/acciones-entrar";
import { Boton, Etiqueta, LineaDorada, Saludo, Tarjeta } from "@/components/ui";
import { LogOut } from "lucide-react";

// Inicio provisional (parte 5). En la parte 6 tendrá la barra inferior,
// y en las partes 9 y 13 las tareas y el avance.
export default async function Inicio() {
  const yo = await exigirUsuario();

  return (
    <main className="mx-auto w-full max-w-md space-y-6 px-4 py-10">
      <header className="space-y-1">
        {yo.rol === "lider" && <Etiqueta>Líder</Etiqueta>}
        <Saludo className="pt-2">Bendiciones,</Saludo>
        <h1 className="text-4xl">{yo.nombre}</h1>
        {yo.area && <p className="text-sm text-texto-suave">{yo.area}</p>}
      </header>
      <LineaDorada />
      <Tarjeta className="space-y-2 text-sm">
        <p className="font-semibold">Entraste correctamente.</p>
        <p className="text-texto-suave">
          Aquí aparecerán tus tareas. Por ahora puedes cerrar sesión para probar entrar con otra persona.
        </p>
      </Tarjeta>
      <form action={salir}>
        <Boton variante="secundario" anchoCompleto type="submit">
          <LogOut size={18} strokeWidth={1.75} /> Cerrar sesión
        </Boton>
      </form>
    </main>
  );
}
