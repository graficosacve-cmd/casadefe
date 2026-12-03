"use client";
// Barra inferior: cambia según el rol (miembro o líder).
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Ellipsis,
  House,
  ListChecks,
  SquarePlus,
  type LucideIcon,
} from "lucide-react";
import type { Rol } from "@/lib/sesion";

type Boton = {
  href: string;
  texto: string;
  icono: LucideIcon;
  contador?: number;
};

export function BarraInferior({
  rol,
  pendientes,
}: {
  rol: Rol;
  pendientes: number;
}) {
  const ruta = usePathname();

  const botones: Boton[] =
    rol === "lider"
      ? [
          { href: "/inicio", texto: "Inicio", icono: House },
          { href: "/asignar", texto: "Asignar", icono: SquarePlus },
          {
            href: "/aprobar",
            texto: "Aprobar",
            icono: BadgeCheck,
            contador: pendientes,
          },
          { href: "/calendario", texto: "Calendario", icono: CalendarDays },
          { href: "/mas", texto: "Más", icono: Ellipsis },
        ]
      : [
          { href: "/inicio", texto: "Inicio", icono: House },
          { href: "/tareas", texto: "Tareas", icono: ListChecks },
          { href: "/calendario", texto: "Calendario", icono: CalendarDays },
          { href: "/recursos", texto: "Recursos", icono: BookOpen },
          { href: "/mas", texto: "Más", icono: Ellipsis },
        ];

  return (
    <nav
      aria-label="Menú principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-borde bg-tarjeta/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {botones.map(({ href, texto, icono: Icono, contador }) => {
          const activo = ruta === href || ruta.startsWith(href + "/");
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={activo ? "page" : undefined}
                className={`relative flex min-h-15 flex-col items-center justify-center gap-1 text-[11px] ${
                  activo
                    ? "font-semibold text-vino"
                    : "font-medium text-texto-suave"
                }`}
              >
                {/* línea dorada fina sobre el botón activo */}
                {activo && (
                  <span className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-dorado-linea" />
                )}
                <span className="relative">
                  <Icono size={22} strokeWidth={activo ? 2 : 1.6} aria-hidden />
                  {!!contador && contador > 0 && (
                    <span
                      className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-vino px-1 text-[10px] font-semibold leading-none text-white"
                      aria-label={`${contador} por aprobar`}
                    >
                      {contador > 99 ? "99+" : contador}
                    </span>
                  )}
                </span>
                {texto}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
