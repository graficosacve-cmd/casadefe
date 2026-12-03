// Página de muestra del estilo visual (parte 2). Solo para revisar el diseño;
// se quitará antes de publicar la app.
import Image from "next/image";
import { Bell, Camera, Check, ChevronRight, Clock, Link2, MessageCircle, Upload } from "lucide-react";
import { Boton, BarraAvance, Etiqueta, EtiquetaFormato, LineaDorada, Saludo, Tarjeta } from "@/components/ui";
import { FORMATOS, type Formato } from "@/lib/formatos";

const colores = [
  ["Fondo", "bg-fondo", "#F7F2EC"],
  ["Tarjeta", "bg-tarjeta", "#FFFCF8"],
  ["Borde", "bg-borde", "#E8DDD2"],
  ["Texto", "bg-texto", "#2B2124"],
  ["Texto suave", "bg-texto-suave", "#6B5F60"],
  ["Vino", "bg-vino", "#7B1622"],
  ["Vino oscuro", "bg-vino-oscuro", "#5A0F18"],
  ["Vino suave", "bg-vino-suave", "#F4E4E4"],
  ["Dorado línea", "bg-dorado-linea", "#B8914A"],
  ["Dorado texto", "bg-dorado", "#87672C"],
  ["Hecho", "bg-hecho", "#2F5D50"],
  ["Hecho suave", "bg-hecho-suave", "#E4EFEA"],
] as const;

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-2xl text-vino">{titulo}</h2>
      {children}
    </section>
  );
}

export default function Muestra() {
  return (
    <main className="mx-auto w-full max-w-md space-y-8 px-4 py-8">
      {/* Encabezado tipo pantalla de inicio */}
      <header className="space-y-1">
        <Saludo>Bendiciones,</Saludo>
        <h1 className="text-4xl">Angel</h1>
        <p className="text-sm text-texto-suave">Tienes 2 tareas tuyas y 1 del equipo</p>
      </header>

      <LineaDorada />

      <Seccion titulo="Tipografías">
        <Tarjeta className="space-y-3">
          <p className="text-xs uppercase tracking-wider text-texto-suave">Títulos · Cormorant Garamond 600</p>
          <p className="font-titulo text-3xl font-semibold">Culto de domingo</p>
          <p className="text-xs uppercase tracking-wider text-texto-suave">Texto · Montserrat 400 / 500 / 600</p>
          <p>Texto normal para descripciones y notas.</p>
          <p className="font-medium">Texto medio para datos importantes.</p>
          <p className="font-semibold">Texto fuerte para botones y nombres.</p>
          <p className="text-xs uppercase tracking-wider text-texto-suave">Saludos · Great Vibes</p>
          <Saludo>Bienvenido</Saludo>
        </Tarjeta>
      </Seccion>

      <Seccion titulo="Colores">
        <div className="grid grid-cols-3 gap-3">
          {colores.map(([nombre, clase, hex]) => (
            <div key={nombre} className="space-y-1">
              <div className={`h-14 rounded-boton border border-borde ${clase}`} />
              <p className="text-xs font-medium">{nombre}</p>
              <p className="text-[11px] text-texto-suave">{hex}</p>
            </div>
          ))}
        </div>
      </Seccion>

      <Seccion titulo="Botones">
        <div className="space-y-3">
          <Boton anchoCompleto>
            <Bell size={18} strokeWidth={1.75} /> Asignar y avisar
          </Boton>
          <Boton variante="secundario" anchoCompleto>
            <Upload size={18} strokeWidth={1.75} /> Subir nueva versión
          </Boton>
          <Boton variante="hecho" anchoCompleto>
            <Check size={18} strokeWidth={2} /> Hecho
          </Boton>
          <Boton variante="secundario" anchoCompleto>
            <MessageCircle size={18} strokeWidth={1.75} /> Compartir por WhatsApp
          </Boton>
        </div>
      </Seccion>

      <Seccion titulo="Etiquetas">
        <div className="flex flex-wrap gap-2">
          <Etiqueta>Para ti</Etiqueta>
          <Etiqueta tono="dorado">Todo el equipo</Etiqueta>
          <Etiqueta tono="vino">Líder</Etiqueta>
          <Etiqueta tono="hecho">Aprobado</Etiqueta>
          <Etiqueta tono="dorado">En revisión</Etiqueta>
          <Etiqueta tono="vino">Cambios pedidos</Etiqueta>
          <Etiqueta tono="neutro">Pendiente</Etiqueta>
        </div>
      </Seccion>

      <Seccion titulo="Formatos">
        <div className="space-y-3">
          {(Object.keys(FORMATOS) as Formato[]).map((f) => (
            <Tarjeta key={f} className="flex items-start gap-3">
              <EtiquetaFormato formato={f} />
              <div className="text-sm">
                <p className="font-semibold">
                  {FORMATOS[f].medida} <span className="font-normal text-texto-suave">({FORMATOS[f].proporcion})</span>
                </p>
                <p className="text-texto-suave">{FORMATOS[f].consejo}</p>
              </div>
            </Tarjeta>
          ))}
        </div>
      </Seccion>

      <Seccion titulo="Tarjetas de tarea">
        <div className="space-y-3">
          <Tarjeta className="space-y-3">
            <div className="flex items-center justify-between">
              <Etiqueta>Para ti</Etiqueta>
              <span className="flex items-center gap-1 text-xs text-texto-suave">
                <Clock size={14} strokeWidth={1.75} /> Antes y durante
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-vino-suave text-vino">
                <Camera size={20} strokeWidth={1.75} />
              </span>
              <div>
                <p className="font-semibold">Tomar fotos</p>
                <p className="text-xs text-texto-suave">Asignada por Pastor Juan</p>
              </div>
            </div>
            <Boton variante="secundario" anchoCompleto>
              <Link2 size={18} strokeWidth={1.75} /> Pegar enlace y marcar &quot;Subidas&quot;
            </Boton>
          </Tarjeta>

          <Tarjeta className="space-y-3">
            <div className="flex items-center justify-between">
              <Etiqueta tono="dorado">Todo el equipo</Etiqueta>
              <span className="flex items-center gap-1 text-xs text-texto-suave">
                <Clock size={14} strokeWidth={1.75} /> Antes y durante
              </span>
            </div>
            <p className="font-semibold">Cambiar la pantalla</p>
            <Boton variante="hecho" anchoCompleto>
              <Check size={18} strokeWidth={2} /> Hecho por María
            </Boton>
          </Tarjeta>
        </div>
      </Seccion>

      <Seccion titulo="Avance del culto">
        <Tarjeta className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-titulo text-xl font-semibold">Culto de domingo</p>
              <p className="text-xs text-texto-suave">Domingo 6 de diciembre</p>
            </div>
            <ChevronRight className="text-dorado-linea" strokeWidth={1.75} />
          </div>
          <LineaDorada />
          <BarraAvance titulo="Antes y durante" hechas={5} total={7} />
          <BarraAvance titulo="Después" hechas={1} total={4} />
        </Tarjeta>
      </Seccion>

      <Seccion titulo="Logo">
        <Tarjeta className="flex justify-center py-6">
          <Image src="/logo.png" alt="Casa de Fe" width={120} height={131} />
        </Tarjeta>
      </Seccion>
    </main>
  );
}
