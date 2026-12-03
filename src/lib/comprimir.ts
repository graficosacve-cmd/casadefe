// Comprime una imagen EN EL TELÉFONO antes de subirla.
// Resultado: JPEG de máximo 1080 px de ancho y ~350 KB.

const ANCHO_MAXIMO = 1080;
const ALTO_MAXIMO = 1920;
export const PESO_OBJETIVO = 350_000;

function cargar(archivo: File): Promise<HTMLImageElement> {
  return new Promise((ok, falla) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      ok(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      falla(new Error("No se pudo abrir la imagen."));
    };
    img.src = url;
  });
}

const aBlob = (lienzo: HTMLCanvasElement, calidad: number) =>
  new Promise<Blob>((ok, falla) =>
    lienzo.toBlob(
      (b) => (b ? ok(b) : falla(new Error("No se pudo comprimir."))),
      "image/jpeg",
      calidad,
    ),
  );

export async function comprimir(
  archivo: File,
): Promise<{ blob: Blob; ancho: number; alto: number }> {
  const img = await cargar(archivo);
  let escala = Math.min(
    1,
    ANCHO_MAXIMO / img.naturalWidth,
    ALTO_MAXIMO / img.naturalHeight,
  );

  for (let intento = 0; intento < 4; intento++) {
    const ancho = Math.round(img.naturalWidth * escala);
    const alto = Math.round(img.naturalHeight * escala);
    const lienzo = document.createElement("canvas");
    lienzo.width = ancho;
    lienzo.height = alto;
    const ctx = lienzo.getContext("2d")!;
    ctx.fillStyle = "#ffffff"; // si la imagen tiene transparencia, fondo blanco
    ctx.fillRect(0, 0, ancho, alto);
    ctx.drawImage(img, 0, 0, ancho, alto);

    for (const calidad of [0.88, 0.8, 0.72, 0.64]) {
      const blob = await aBlob(lienzo, calidad);
      if (blob.size <= PESO_OBJETIVO) return { blob, ancho, alto };
    }
    escala *= 0.85; // todavía muy pesada: un poco más pequeña
  }
  throw new Error("La imagen es demasiado pesada.");
}
