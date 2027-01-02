const CACHE_NAME = 'tricoach-v124';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './sync.js',
  './coach.js',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url;
  // Network-only for external APIs (Intervals.icu, Supabase, Gemini, Groq)
  if (
    url.includes('intervals.icu') ||
    url.includes('supabase.co') ||
    url.includes('generativelanguage.googleapis.com') ||
    url.includes('api.groq.com')
  ) {
    return;
  }

  // Network-first for HTML, JS and CSS so app updates appear immediately when online
  const isCodeOrHtml = event.request.mode === 'navigate'
    || /\.(html|js|css)(\?|$)/i.test(url);
  if (isCodeOrHtml) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((r) => r || (event.request.mode === 'navigate' ? caches.match('./index.html') : new Response('', { status: 504, statusText: 'Offline' }))))
    );
    return;
  }

  // Cache-first for static icons/manifest with safe ok-check and offline fallback
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => new Response('', { status: 504, statusText: 'Offline' }));
    })
  );
});
