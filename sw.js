/**
 * ============================================================================
 *  Service Worker — Goa X Adobe Express for Education
 * ============================================================================
 *  Caches the static app shell for fast loads and offline resilience.
 *  SECURITY RULE: NEVER cache credentials or student records!
 * ============================================================================
 */

const CACHE_NAME = 'gx-shell-v2.9.0';

// App shell files to pre-cache on install
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/theme.css',
  './css/components.css',
  './css/app.css',
  './js/config.js',
  './js/main.js',
  './js/router.js',
  './js/utils/dom.js',
  './js/utils/icons.js',
  './js/utils/brand.js',
  './js/utils/clipboard.js',
  './js/utils/analytics.js',
  './js/components/Modal.js',
  './js/components/Toast.js',
  './js/components/Skeleton.js',
  './js/components/Navbar.js',
  './js/components/Footer.js',
  './js/components/VideoPlayer.js',
  './js/components/ContentCard.js',
  './js/components/AppDownload.js',
  './js/components/SearchableSelect.js',
  './assets/img/favicon.svg',
];

// URLs or query patterns that MUST NEVER be cached
function isExcludedFromCache(url) {
  const u = url.toLowerCase();
  return (
    u.includes('students.json') ||
    u.includes('action=getcredentials') ||
    u.includes('action=getstudents') ||
    u.includes('googletagmanager.com') ||
    u.includes('google-analytics.com') ||
    u.includes('analytics.google.com')
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return null;
        })
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Only handle GET requests
  if (req.method !== 'GET') return;

  const url = req.url;

  // STRICT RULE: Never cache credentials or student personal responses
  if (isExcludedFromCache(url)) {
    event.respondWith(fetch(req));
    return;
  }

  // Network-first for dynamic navigation and mock data, cache fallback for shell
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) {
        // Return cached asset, revalidate in background
        fetch(req)
          .then((networkRes) => {
            if (networkRes && networkRes.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(req, networkRes));
            }
          })
          .catch(() => {});
        return cached;
      }
      return fetch(req).then((networkRes) => {
        // Cache new static assets
        if (networkRes && networkRes.status === 200 && (url.includes('/css/') || url.includes('/js/') || url.includes('/assets/'))) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return networkRes;
      });
    })
  );
});
