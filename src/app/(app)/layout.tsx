// Marco de todas las pantallas para quien ya entró: contenido + barra inferior.
// Si no hay sesión, exigirUsuario() devuelve a la pantalla "Entrar".
import { exigirUsuario } from "@/lib/sesion";
import { db } from "@/lib/supabase";
import { BarraInferior } from "@/components/barra-inferior";

export default async function MarcoApp({ children }: LayoutProps<"/">) {
  const yo = await exigirUsuario();

  // Número de diseños esperando aprobación (solo se muestra al líder)
  let pendientes = 0;
  if (yo.rol === "lider") {
    const { count } = await db()
      .from("tareas")
      .select("id", { count: "exact", head: true })
      .eq("iglesia_id", yo.iglesia_id)
      .eq("estado", "en_revision");
    pendientes = count ?? 0;
  }

  return (
    <>
      <div className="flex flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom))]">
        {children}
      </div>
      <BarraInferior rol={yo.rol} pendientes={pendientes} />
    </>
  );
}
