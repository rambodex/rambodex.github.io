// Rambodex offline support. Bump VERSION when files change.
const VERSION = "rambodex-v87";
const CORE = ["./", "./quiz/", "./league/", "./total/", "./zero/", "./count.js", "./shell.js", "./shell.css", "./badges.js", "./dex.js", "./league/badges.webp", "./league/styles.webp", "./league/style.css", "./league/data.js", "./league/game.js", "./league/titan-one.woff2", "./league/rubik.woff2", "./league/trainers.png", "./league/kanto.webp", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./favicon-32.png","./chakra-petch-500.woff2","./chakra-petch-700.woff2","./inter-400.woff2","./inter-500.woff2","./inter-600.woff2","./inter-700.woff2","./pixelify-sans-500.woff2","./pixelify-sans-700.woff2","./spr/s0.webp","./spr/s1.webp","./spr/s2.webp","./spr/s3.webp","./spr/s4.webp","./spr/s5.webp","./spr/s6.webp"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache: "no-cache"})))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Pages: try the network first so updates show up, fall back to the saved copy offline.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req, {cache: "no-cache"}).then(res => {
      if (!res.ok) return res; const copy = res.clone(); caches.open(VERSION).then(c => c.put(url.origin + url.pathname, copy)); return res;
    }).catch(() => caches.match(url.origin + url.pathname).then(hit => hit || caches.match("./"))));
    return;
  }
  // Scripts and styles: always ask for the newest first, so page and code belong together. The saved copy helps offline and on slow connections.
  if (url.origin === location.origin && /\.(js|css)$/.test(url.pathname)) {
    const net = fetch(req, {cache: "no-cache"});
    e.waitUntil(net.then(res => { if (res.ok) { const copy = res.clone(); return caches.open(VERSION).then(c => c.put(req, copy)); } }).catch(() => {}));
    e.respondWith(caches.open(VERSION).then(c => c.match(req)).then(hit => hit ? Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(ok, 3000, hit))]) : net));
    return;
  }
  // Icons, manifest and Google Fonts: use the saved copy, refresh it in the background.
  if (url.origin === location.origin || url.host.endsWith("fonts.googleapis.com") || url.host.endsWith("fonts.gstatic.com")) {
    e.respondWith(caches.open(VERSION).then(c => c.match(req).then(hit => {
      const net = fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
  }
});
