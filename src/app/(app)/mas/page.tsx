import Image from "next/image";
import Link from "next/link";
import { Bell, CalendarPlus, ChevronRight, Users } from "lucide-react";
import { exigirUsuario } from "@/lib/sesion";
import { salir } from "@/app/acciones-entrar";
import { Etiqueta, LineaDorada, Tarjeta } from "@/components/ui";
import { BotonSalir, PanelAvisos } from "@/components/avisos";

export default async function Mas() {
  const yo = await exigirUsuario();
  const esLider = yo.rol === "lider";

  return (
    <main className="mx-auto w-full max-w-md space-y-6 px-4 pt-10">
      <h1 className="text-3xl text-vino">Más</h1>

      {/* Perfil */}
      <Tarjeta className="flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-vino-suave font-titulo text-2xl font-semibold text-vino">
          {yo.nombre.charAt(0)}
        </span>
        <div className="min-w-0 space-y-1">
          <p className="truncate font-titulo text-2xl font-semibold leading-tight">
            {yo.nombre}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Etiqueta tono={esLider ? "vino" : "dorado"}>
              {esLider ? "Líder" : "Miembro"}
            </Etiqueta>
            {yo.area && (
              <span className="text-xs text-texto-suave">{yo.area}</span>
            )}
          </div>
        </div>
      </Tarjeta>

      {/* Avisos en este teléfono */}
      <section className="space-y-2">
        <h2 className="flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-[0.15em] text-dorado">
          <Bell size={14} strokeWidth={1.75} /> Avisos
        </h2>
        <Tarjeta>
          <PanelAvisos />
        </Tarjeta>
      </section>

      {/* Solo líderes */}
      {esLider && (
        <section className="space-y-2">
          <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.15em] text-dorado">
            Administración
          </h2>
          <Tarjeta className="divide-y divide-borde p-0">
            <FilaMenu
              href="/mas/equipo"
              icono={<Users size={20} strokeWidth={1.6} />}
              titulo="Equipo"
              detalle="Agregar personas, rol, PIN y desactivar"
            />
            <FilaMenu
              href="/mas/cultos"
              icono={<CalendarPlus size={20} strokeWidth={1.6} />}
              titulo="Cultos"
              detalle="Crear culto con fecha y título"
            />
          </Tarjeta>
        </section>
      )}

      <BotonSalir salir={salir} />

      <LineaDorada />
      <div className="flex items-center justify-center gap-2 pb-4 text-xs text-texto-suave">
        <Image src="/simbolo.png" alt="" width={18} height={18} />
        Casa de Fe · Equipo de multimedia
      </div>
    </main>
  );
}

function FilaMenu({
  href,
  icono,
  titulo,
  detalle,
}: {
  href: string;
  icono: React.ReactNode;
  titulo: string;
  detalle: string;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-15 items-center gap-3 px-4 py-3 active:bg-vino-suave"
    >
      <span className="text-vino">{icono}</span>
      <span className="flex-1">
        <span className="block font-semibold">{titulo}</span>
        <span className="block text-xs text-texto-suave">{detalle}</span>
      </span>
      <ChevronRight
        size={18}
        strokeWidth={1.6}
        className="text-dorado-linea"
        aria-hidden
      />
    </Link>
  );
}
