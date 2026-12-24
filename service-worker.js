const prefix = "impostor-cache-" + self.registration.scope + "-";
const current = prefix + "v2";
const files = [
  "./index.html",
  "./jogo.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./js/app.js",
  "./js/game-core.js",
  "./js/infiltrado.js",
  "./js/jogo.js",
  "./js/locais.js",
  "./js/mesa.js",
  "./js/palavras.js",
  "./js/pwa.js",
  "./assets/favicon.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/logo.png",
  "./assets/vendor/bootstrap-icons.woff2",
  "./assets/vendor/bootstrap.bundle.min.js",
  "./assets/vendor/bootstrap.min.css",
  "./assets/vendor/fa-brands-400.woff2",
  "./assets/vendor/fa-regular-400.woff2",
  "./assets/vendor/fa-solid-900.woff2",
  "./assets/vendor/fa-v4compatibility.woff2",
  "./assets/vendor/fa.css",
  "./assets/vendor/fonts.css",
  "./assets/vendor/ibm-plex-mono-latin-400-normal.woff2",
  "./assets/vendor/ibm-plex-mono-latin-500-normal.woff2",
  "./assets/vendor/ibm-plex-mono-latin-600-normal.woff2",
  "./assets/vendor/icons.css",
  "./assets/vendor/manrope-latin-wght-normal.woff2",
  "./assets/vendor/space-grotesk-latin-wght-normal.woff2"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(current)
    .then(cache => cache.addAll(files.map(url => new Request(url, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== current).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || !event.request.url.startsWith(self.registration.scope)) return;
  const url = new URL(event.request.url);
  url.search = "";
  if (url.href === self.registration.scope) url.pathname += "index.html";
  event.respondWith(caches.open(current).then(cache => cache.match(url.href))
    .then(hit => hit || fetch(event.request)));
});
