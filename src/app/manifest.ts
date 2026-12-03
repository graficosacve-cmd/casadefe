import type { MetadataRoute } from "next";

// "Ficha" de la app que lee el teléfono al instalarla: nombre, ícono y colores.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Casa de Fe · Equipo de multimedia",
    short_name: "Casa de Fe",
    description:
      "Organiza y aprueba el trabajo del equipo de multimedia de la Iglesia Casa de Fe",
    lang: "es",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFFFF",
    theme_color: "#FFFFFF",
    icons: [
      {
        src: "/iconos/icono-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/iconos/icono-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/iconos/icono-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
