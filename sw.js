const CACHE_NAME = 'kasera-v4';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/css/variables.css',
  '/css/base.css',
  '/css/components.css',
  '/css/screens.css',
  '/js/data.js',
  '/js/state.js',
  '/js/components.js',
  '/js/pages/beranda.js',
  '/js/pages/transaksi.js',
  '/js/pages/kasbon.js',
  '/js/pages/laporan.js',
  '/js/pages/pengaturan.js',
  '/js/app.js',
  '/assets/logo-kasera.svg',
  '/assets/icon-192.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});