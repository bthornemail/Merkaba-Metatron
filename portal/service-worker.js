// Service Worker for The Logos Metaverse
const CACHE_VERSION = 'logos-v1';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/styles/main.css',
  '/src/main.ts',
  '/src/core/logos.wasm',
  '/manifest.json'
];

// Install: Cache core assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate: Clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => 
      Promise.all(
        keys.filter(key => key !== CACHE_VERSION)
            .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch: Serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  // Skip service worker for Vite dev server (HMR, etc.)
  const url = new URL(event.request.url);
  if (url.hostname === 'localhost' && (url.pathname.includes('/@') || url.pathname.includes('/node_modules'))) {
    return; // Let browser handle it
  }
  
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request).then(response => {
          // Don't cache non-successful responses or non-GET requests
          if (!response || response.status !== 200 || response.type !== 'basic' || event.request.method !== 'GET') {
            return response;
          }
          
          // Don't cache Vite dev server responses
          if (url.hostname === 'localhost' && (url.pathname.includes('/src/') || url.pathname.includes('.ts'))) {
            return response;
          }
          
          // Clone the response for caching
          const responseToCache = response.clone();
          
          caches.open(CACHE_VERSION).then(cache => {
            cache.put(event.request, responseToCache).catch(() => {
              // Ignore cache errors
            });
          });
          
          return response;
        }).catch(error => {
          console.error('Fetch failed:', error);
          // Return offline page or fallback
          if (event.request.destination === 'document') {
            return caches.match('/index.html').then(cached => {
              return cached || new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
            });
          }
          // Return a proper Response for other requests
          return new Response('Network error', { 
            status: 503, 
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'text/plain' }
          });
        });
      })
      .catch(() => {
        // Fallback: try to fetch from network
        return fetch(event.request).catch(() => {
          // Last resort: return error response
          if (event.request.destination === 'document') {
            return caches.match('/index.html').then(cached => {
              return cached || new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
            });
          }
          return new Response('Network error', { 
            status: 503, 
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'text/plain' }
          });
        });
      })
  );
});

