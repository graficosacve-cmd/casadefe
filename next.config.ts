import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Para subir diseños: cada imagen llega comprimida (máx. ~350 KB) y un
      // carrusel tiene hasta 10 láminas. Vercel acepta hasta 4,5 MB por envío.
      bodySizeLimit: "4mb",
    },
  },
  // Tailwind (el sistema de estilos) se procesa aquí.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        // El service worker nunca se guarda en caché, así siempre se usa la versión más nueva.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;
