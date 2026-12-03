import { ListChecks } from "lucide-react";
import { Proximamente } from "@/components/proximamente";

// Provisional: la lista de tareas se construye en la parte 9.
export default function Tareas() {
  return (
    <Proximamente
      titulo="Tareas"
      icono={ListChecks}
      texto="En construcción: tus tareas aparecerán aquí en la parte 9."
    />
  );
}
