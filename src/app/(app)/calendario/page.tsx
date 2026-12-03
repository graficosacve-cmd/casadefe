import { CalendarDays } from "lucide-react";
import { Proximamente } from "@/components/proximamente";

export default function Calendario() {
  return (
    <Proximamente
      titulo="Calendario"
      icono={CalendarDays}
      texto="Aquí verás la semana con los cultos y quién sirve en cada uno. Llega en la siguiente etapa."
    />
  );
}
