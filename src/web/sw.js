/* Service worker de Biblioteca autodidacta.
   - La página (index.html) se pide primero a internet, para que siempre llegue la versión nueva;
     sin conexión se usa la guardada.
   - Lo demás (música, imágenes, fondos) sale al instante de lo guardado y se actualiza por detrás. */
const CACHE = 'autodidacta-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('autodidacta-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || req.headers.has('range')) return;
  if (url.pathname.startsWith('/hf/')) return; // el modelo de voz lo guarda el propio motor (OPFS); no duplicarlo aquí
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(new Request(url.pathname), c)); }
      return res;
    }).catch(() => caches.match(new Request(url.pathname)).then(r => r || caches.match('./'))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(ca => ca.match(req).then(hit => {
    const net = fetch(req).then(res => { if (res.ok) ca.put(req, res.clone()); return res; });
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  })));
});
