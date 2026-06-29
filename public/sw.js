self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Pass-through fetch handler required to satisfy PWA installability requirements
  event.respondWith(
    fetch(event.request).catch(() => {
      return new Response('Network error occurred.');
    })
  );
});
