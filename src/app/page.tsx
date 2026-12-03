import Image from "next/image";
import { redirect } from "next/navigation";
import { LineaDorada, Saludo } from "@/components/ui";
import { AyudaInstalar } from "@/components/pwa";
import { db, idIglesia } from "@/lib/supabase";
import { usuarioActual } from "@/lib/sesion";
import { FormularioEntrar } from "./formulario-entrar";

// Pantalla "Entrar"
export default async function Entrar() {
  // Si ya entró antes (sesión de 30 días), va directo a su inicio.
  if (await usuarioActual()) redirect("/inicio");

  const iglesia = await idIglesia();
  const { data: personas } = await db()
    .from("usuarios")
    .select("id, nombre")
    .eq("iglesia_id", iglesia)
    .eq("activo", true)
    .order("nombre");

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center px-4 pb-10 pt-10 text-center">
      <FormularioEntrar
        personas={personas ?? []}
        encabezado={
          <>
            <Image
              src="/logo.png"
              alt="Casa de Fe"
              width={104}
              height={114}
              priority
            />
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-texto-suave">
              Casa de Fe · Equipo de multimedia
            </p>
            <LineaDorada className="w-40" />
            <Saludo className="text-5xl">Bienvenido</Saludo>
          </>
        }
        pie={<AyudaInstalar />}
      />
    </main>
  );
}
