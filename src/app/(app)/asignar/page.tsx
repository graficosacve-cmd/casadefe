import { SquarePlus } from "lucide-react";
import { Proximamente } from "@/components/proximamente";
import { exigirLider } from "@/lib/sesion";

// Solo líderes. El formulario se construye en la parte 8.
export default async function Asignar() {
  await exigirLider();
  return (
    <Proximamente
      titulo="Asignar tarea"
      icono={SquarePlus}
      texto="En construcción: el formulario para asignar llega en la parte 8."
    />
  );
}
