import { BadgeCheck } from "lucide-react";
import { Proximamente } from "@/components/proximamente";
import { exigirLider } from "@/lib/sesion";

// Solo líderes. La revisión de diseños se construye en la parte 12.
export default async function Aprobar() {
  await exigirLider();
  return (
    <Proximamente
      titulo="Por aprobar"
      icono={BadgeCheck}
      texto="En construcción: aquí revisarás los diseños en la parte 12."
    />
  );
}
