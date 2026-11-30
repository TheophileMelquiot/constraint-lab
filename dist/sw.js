const cacheName = 'constraint-lab-shell-v3';
const assets = ['./', './index.html', './styles.css', './app.mjs', './course.mjs', './session2.mjs', './labs.mjs', './lab-models.mjs', './model.mjs', './storage.mjs', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
const entry = new URL('./index.html', self.location.href).href;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(assets)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const versions = await caches.keys();
    await Promise.all(versions.filter((key) => key.startsWith('constraint-lab-shell-') && key !== cacheName).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith(caches.open(cacheName).then(async (cache) => (await cache.match(entry)) || fetch(request)));
    return;
  }
  event.respondWith(caches.open(cacheName).then(async (cache) => (await cache.match(request)) || fetch(request)));
});
