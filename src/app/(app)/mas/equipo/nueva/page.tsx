import { exigirLider } from "@/lib/sesion";
import { Encabezado } from "@/components/encabezado";
import { FormularioNuevaPersona } from "../formularios";

export default async function NuevaPersona() {
  await exigirLider();
  return (
    <main className="mx-auto w-full max-w-md space-y-5 px-4 pt-6">
      <Encabezado
        titulo="Agregar persona"
        volver="/mas/equipo"
        textoVolver="Equipo"
      />
      <FormularioNuevaPersona />
    </main>
  );
}
