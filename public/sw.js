// Service worker sencillo de Casa de Fe.
// - Hace que la app se pueda instalar.
// - Si no hay internet, muestra una página amable en vez de un error.
// - En la parte 14 aquí se reciben los avisos (notificaciones).

const CACHE = "casadefe-v1";
const PAGINA_SIN_INTERNET = "/sin-internet.html";

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([PAGINA_SIN_INTERNET, "/simbolo.png"]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nombres) => Promise.all(nombres.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  // Solo intervenimos al LEER (GET); al enviar datos no se toca nada.
  if (evento.request.method !== "GET") return;
  if (evento.request.mode === "navigate") {
    // Al abrir una página: primero internet; si no hay, la página "Sin conexión".
    evento.respondWith(fetch(evento.request).catch(() => caches.match(PAGINA_SIN_INTERNET)));
    return;
  }
  // Lo demás va directo a internet; si falla, se usa lo guardado (por ejemplo, el símbolo).
  evento.respondWith(
    fetch(evento.request).catch(() =>
      caches.match(evento.request).then((guardado) => guardado || Response.error()),
    ),
  );
});
