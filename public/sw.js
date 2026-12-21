const CACHE = 'recoverwell-v3';
const PRECACHE = ['/', '/index.html', '/manifest.json', '/icon.svg'];

// ── Install ────────────────────────────────────────────────
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)));
  self.skipWaiting();
});

// ── Activate ───────────────────────────────────────────────
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ── Fetch (cache-first) ────────────────────────────────────
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // Never cache API/auth traffic — only same-origin app assets.
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      const network = fetch(e.request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => {
        // Offline: serve the cached app shell for navigations.
        if (e.request.mode === 'navigate') return caches.match('/index.html');
        return cached;
      });
      return cached || network;
    })
  );
});

// ── Push notifications ────────────────────────────────────
self.addEventListener('push', e => {
  let payload = { title: 'RecoverWell', body: 'Time for your daily check-in.' };
  try { payload = { ...payload, ...e.data.json() }; } catch {}

  e.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icon.svg',
      badge: '/icon.svg',
      tag: 'recoverwell-reminder',
      renotify: true,
      vibrate: [200, 100, 200],
      data: { url: payload.url || '/' },
    })
  );
});

// ── Notification click → open app ─────────────────────────
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      const existing = list.find(c => c.url.includes(self.location.origin));
      return existing ? existing.focus() : clients.openWindow(e.notification.data?.url || '/');
    })
  );
});
