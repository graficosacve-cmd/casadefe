// Service worker sencillo de Casa de Fe.
// - Hace que la app se pueda instalar.
// - Si no hay internet, muestra una página amable en vez de un error.
// - Recibe los avisos (notificaciones) aunque la app esté cerrada.

const CACHE = "casadefe-v2";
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
      .then((nombres) =>
        Promise.all(
          nombres.filter((n) => n !== CACHE).map((n) => caches.delete(n)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  // Solo intervenimos al LEER (GET); al enviar datos no se toca nada.
  if (evento.request.method !== "GET") return;
  if (evento.request.mode === "navigate") {
    // Al abrir una página: primero internet; si no hay, la página "Sin conexión".
    evento.respondWith(
      fetch(evento.request).catch(() => caches.match(PAGINA_SIN_INTERNET)),
    );
    return;
  }
  // Lo demás va directo a internet; si falla, se usa lo guardado (por ejemplo, el símbolo).
  evento.respondWith(
    fetch(evento.request).catch(() =>
      caches
        .match(evento.request)
        .then((guardado) => guardado || Response.error()),
    ),
  );
});

// Llega un aviso desde el servidor: se muestra en el teléfono.
self.addEventListener("push", (evento) => {
  let aviso = {
    titulo: "Casa de Fe",
    cuerpo: "Tienes una novedad.",
    url: "/inicio",
  };
  try {
    aviso = { ...aviso, ...evento.data.json() };
  } catch {}
  evento.waitUntil(
    self.registration.showNotification(aviso.titulo, {
      body: aviso.cuerpo,
      icon: "/iconos/icono-192.png",
      badge: "/iconos/icono-192.png",
      data: { url: aviso.url },
      lang: "es",
    }),
  );
});

// Al tocar el aviso: abre la app en la pantalla indicada.
self.addEventListener("notificationclick", (evento) => {
  evento.notification.close();
  const url = new URL(
    evento.notification.data?.url || "/inicio",
    self.location.origin,
  ).href;
  evento.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((ventanas) => {
        for (const v of ventanas) {
          if ("focus" in v) {
            v.navigate(url);
            return v.focus();
          }
        }
        return self.clients.openWindow(url);
      }),
  );
});
