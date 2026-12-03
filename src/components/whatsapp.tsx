// Botón "Compartir por WhatsApp": abre WhatsApp con el texto listo; la persona elige a quién.
import { MessageCircle } from "lucide-react";

export function BotonWhatsApp({
  enlace,
  texto = "Compartir por WhatsApp",
}: {
  enlace: string;
  texto?: string;
}) {
  return (
    <a
      href={enlace}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-boton border border-borde bg-tarjeta px-4 text-[15px] font-semibold text-texto"
    >
      <MessageCircle size={18} strokeWidth={1.75} className="text-hecho" />
      {texto}
    </a>
  );
}
