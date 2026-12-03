// Fechas en español. Los cultos guardan solo el día ("2026-12-06").

// Zona horaria de la iglesia, para saber qué día es "hoy".
export const ZONA_HORARIA = process.env.ZONA_HORARIA || "America/Caracas";

/** "Domingo 6 de diciembre" */
export function fechaLarga(fecha: string) {
  const t = new Date(`${fecha}T12:00:00Z`)
    .toLocaleDateString("es", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    })
    .replace(",", "");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** "dom 6 dic" */
export function fechaCorta(fecha: string) {
  return new Date(`${fecha}T12:00:00Z`)
    .toLocaleDateString("es", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    })
    .replace(/[.,]/g, "");
}

/** Hoy en la zona de la iglesia, como "2026-12-03" */
export function hoy() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_HORARIA }).format(
    new Date(),
  );
}

/** ¿Sigue bloqueada la persona? (bloqueado_hasta en el futuro) */
export function sigueBloqueado(bloqueadoHasta: string | null) {
  return !!bloqueadoHasta && Date.parse(bloqueadoHasta) > Date.now();
}

/** "dom 6 dic, 10:35 a. m." en la hora de la iglesia */
export function fechaHora(instante: string) {
  return new Date(instante).toLocaleString("es", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: ZONA_HORARIA,
  });
}

/** ¿Pasó hace menos de tantas horas? */
export function haceMenosDe(horas: number, instante: string | null) {
  return !!instante && Date.now() - Date.parse(instante) < horas * 3600_000;
}
