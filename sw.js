// Service worker del kit: permite instalarlo como app y abrirlo sin conexión.
// Estrategia: primero la red (para ver siempre tus cambios publicados); si no hay
// internet, usa la copia guardada. Las llamadas a Anthropic y Google NO se guardan.
// Al cambiar archivos del kit no hace falta tocar nada aquí; sube VERSION solo si
// quieres forzar que se borre la copia vieja.
const VERSION = 'kit-v1';
const PRECACHE = [
  "./manifest.webmanifest",
  "./shared/img/icons/apple-touch-icon.png",
  "./shared/img/icons/icon-192.png",
  "./shared/img/icons/icon-512.png",
  "./shared/img/icons/icon-maskable-512.png",
  "./data/costos_m2_queretaro.json",
  "./data/fianzas_retenciones.json",
  "./data/nom_001_sede_2012.json",
  "./data/normativa_estructural_qro.json",
  "./data/precios_materiales_2026.json",
  "./data/uma_salarios.json",
  "./demo/",
  "./",
  "./shared/css/aec-theme.css",
  "./shared/img/logo_igb.png",
  "./shared/js/calculo.js",
  "./shared/js/claude-client.js",
  "./shared/js/data.js",
  "./shared/js/gemini-client.js",
  "./shared/js/gemini-text.js",
  "./shared/js/icons.js",
  "./shared/js/pdf-export.js",
  "./shared/js/presets.js",
  "./shared/js/ui-components.js",
  "./shared/vendor/jspdf.plugin.autotable.min.js",
  "./shared/vendor/jspdf.umd.min.js",
  "./shared/vendor/xlsx.full.min.js",
  "./tools/01-presupuestador/ejemplo-alcance.json",
  "./tools/01-presupuestador/",
  "./tools/01-presupuestador/prompt.js",
  "./tools/02-visualizador/",
  "./tools/02-visualizador/plan-svg.js",
  "./tools/02-visualizador/prompt.js",
  "./tools/02-visualizador/respaldo.js",
  "./tools/03-propuestas/ejemplo-propuesta.json",
  "./tools/03-propuestas/",
  "./tools/03-propuestas/prompt.js",
  "./tools/04-contenido/ejemplo/contenido.json",
  "./tools/04-contenido/ejemplo/foto-cafe.jpg",
  "./tools/04-contenido/ejemplo/foto-cocina.jpg",
  "./tools/04-contenido/ejemplo/foto.jpg",
  "./tools/04-contenido/ejemplo/render-1.jpg",
  "./tools/04-contenido/ejemplo/render-2.jpg",
  "./tools/04-contenido/ejemplo/render-3.jpg",
  "./tools/04-contenido/",
  "./tools/04-contenido/prompt.js",
  "./tools/05-factibilidad/",
  "./shared/vendor/anthropic-sdk.mjs",
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) =>
    Promise.all(PRECACHE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch {
      return (await cache.match(req, { ignoreSearch: true }))
        || (req.mode === 'navigate' && await cache.match('./demo/'))
        || Response.error();
    }
  })());
});
