// Los 4 formatos de redes, con su medida y el consejo que ve quien diseña.

export type Formato = "reel" | "historia" | "post" | "carrusel";

export const FORMATOS: Record<
  Formato,
  { nombre: string; medida: string; proporcion: string; consejo: string }
> = {
  reel: {
    nombre: "Reel",
    medida: "1080×1920",
    proporcion: "9:16",
    consejo: "Atrapa en 3 segundos; texto en el centro.",
  },
  historia: {
    nombre: "Historia",
    medida: "1080×1920",
    proporcion: "9:16",
    consejo: "Deja libre la parte de arriba y de abajo.",
  },
  post: {
    nombre: "Post",
    medida: "1080×1350",
    proporcion: "4:5",
    consejo: "Una idea por imagen; centra lo importante.",
  },
  carrusel: {
    nombre: "Carrusel",
    medida: "1080×1350",
    proporcion: "4:5",
    consejo:
      "Varias láminas en orden. Portada con gancho, cierre con invitación.",
  },
};
