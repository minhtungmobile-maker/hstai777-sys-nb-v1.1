// HSTAI 777 × V MASTER - Service Worker
// Version: 1.0.0
// Cache Strategy: Cache First, Network Fallback

const CACHE_NAME = 'hstai777-vmaster-v1.0.0';
const OFFLINE_URL = '/offline.html';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/about.html',
  '/ministry.html',
  '/worship.html',
  '/contact.html',
  
  // CSS
  '/css/style.css',
  '/css/responsive.css',
  '/css/fonts.css',
  
  // JavaScript
  '/js/main.js',
  '/js/form-handler.js',
  '/js/pwa.js',
  
  // Images
  '/images/logo.png',
  '/images/favicon.ico',
  '/images/hero-bg.jpg',
  '/images/icon-192x192.png',
  '/images/icon-512x512.png',
  
  // Fonts
  '/assets/fonts/Inter-Regular.woff2',
  '/assets/fonts/Inter-Bold.woff2',
  
  // Manifest
  '/manifest.json'
];

// Install Event - Cache Assets
self.addEventListener('install', event => {
  console.log('🔄 HSTAI777 Service Worker installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✅ Caching app shell');
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => {
        console.log('✅ Skip waiting on install');
        return self.skipWaiting();
      })
      .catch(error => {
        console.error('❌ Cache installation failed:', error);
      })
  );
});

// Activate Event - Clean Old Caches
self.addEventListener('activate', event => {
  console.log('🔄 HSTAI777 Service Worker activating...');
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
    .then(() => {
      console.log('✅ Claiming clients');
      return self.clients.claim();
    })
  );
});

// Fetch Event - Cache Strategy
self.addEventListener('fetch', event => {
  const requestUrl = new URL(event.request.url);
  
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;
  
  // Skip cross-origin requests
  if (requestUrl.origin !== location.origin) return;
  
  // API requests - Network First
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // Cache API responses if successful
          if (response.status === 200) {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });
          }
          return response;
        })
        .catch(() => {
          // Fallback to cache if network fails
          return caches.match(event.request);
        })
    );
    return;
  }
  
  // HTML pages - Network First (for freshness)
  if (event.request.headers.get('accept').includes('text/html')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            });
          return response;
        })
        .catch(() => {
          return caches.match(event.request)
            .then(cachedResponse => {
              if (cachedResponse) {
                return cachedResponse;
              }
              return caches.match(OFFLINE_URL);
            });
        })
    );
    return;
  }
  
  // Static assets - Cache First
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        if (cachedResponse) {
          // Update cache in background
          fetch(event.request)
            .then(response => {
              const responseToCache = response.clone();
              caches.open(CACHE_NAME)
                .then(cache => {
                  cache.put(event.request, responseToCache);
                });
            })
            .catch(() => {}); // Silent fail for background update
          
          return cachedResponse;
        }
        
        // Not in cache - fetch from network
        return fetch(event.request)
          .then(response => {
            // Don't cache if not successful
            if (!response || response.status !== 200) {
              return response;
            }
            
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });
            
            return response;
          })
          .catch(error => {
            console.error('Fetch failed:', error);
            // Return offline page for HTML requests
            if (event.request.headers.get('accept').includes('text/html')) {
              return caches.match(OFFLINE_URL);
            }
          });
      })
  );
});

// Background Sync (if supported)
self.addEventListener('sync', event => {
  if (event.tag === 'sync-form-data') {
    console.log('🔄 Background sync for form data');
    event.waitUntil(syncFormData());
  }
});

async function syncFormData() {
  // Implementation for offline form submission
  const db = await openFormDB();
  const pendingForms = await db.getAll('pendingForms');
  
  for (const form of pendingForms) {
    try {
      await fetch('/api/submit-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form.data)
      });
      
      // Remove from pending if successful
      await db.delete('pendingForms', form.id);
    } catch (error) {
      console.error('Failed to sync form:', error);
    }
  }
}

// Push Notifications
self.addEventListener('push', event => {
  console.log('📲 Push notification received');
  
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'HSTAI 777';
  const options = {
    body: data.body || 'Thông báo mới từ HSTAI 777 × V MASTER',
    icon: '/images/icon-192x192.png',
    badge: '/images/icon-72x72.png',
    tag: data.tag || 'hstai777-notification',
    data: data.url || '/',
    actions: data.actions || [
      { action: 'open', title: 'Mở ứng dụng' },
      { action: 'dismiss', title: 'Đóng' }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', event => {
  console.log('🔔 Notification clicked');
  
  event.notification.close();
  
  if (event.action === 'open') {
    event.waitUntil(
      clients.matchAll({ type: 'window' })
        .then(windowClients => {
          for (const client of windowClients) {
            if (client.url === '/' && 'focus' in client) {
              return client.focus();
            }
          }
          if (clients.openWindow) {
            return clients.openWindow(event.notification.data || '/');
          }
        })
    );
  }
});

// Message handling from main thread
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_CACHE_STATUS') {
    event.ports[0].postMessage({
      cacheName: CACHE_NAME,
      version: '1.0.0'
    });
  }
});