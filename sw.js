// Service worker mínimo da Puma Games: guarda a casca do site para abertura rápida.
// O jogo (pasta jogar/) é servido direto da rede para sempre pegar a versão mais nova.
const CACHE = 'puma-games-v3';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'assets/logo.png', 'assets/icon.png', 'assets/icon-192.png', 'assets/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.pathname.includes('/jogar/')) return; // jogo sempre da rede
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => hit))
  );
});
