/*
 * Service worker for LiveScore.
 *
 * The rules it follows, in order of importance:
 *
 *   1. Never serve a stale live score. Anything under /api or /highlights, and
 *      any page load, goes to the network first. The cache is only a fallback
 *      for when the network is gone.
 *   2. The shell is cached so the app opens instantly and without a connection:
 *      the offline page, the icons, the manifest and the built JS/CSS.
 *   3. Only GET requests to this origin are cached. A POST is never cached, and
 *      nothing from another origin (crests, thumbnails, YouTube) is touched.
 *
 * Built assets carry a content hash in their filename, so they are cached
 * cache-first forever under a versioned cache name. Bumping CACHE_VERSION is how
 * you throw all of it away.
 */

const CACHE_VERSION = 'v1'
const SHELL_CACHE = `livescore-shell-${CACHE_VERSION}`
const ASSET_CACHE = `livescore-assets-${CACHE_VERSION}`

const SHELL_URLS = [
  '/offline.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-192.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
]

/** Precache the shell. Failure to fetch one file must not break installation. */
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE)
      await Promise.all(
        SHELL_URLS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => {
            // A missing optional file should not block the worker from installing.
          }),
        ),
      )
      await self.skipWaiting()
    })(),
  )
})

/** Drop caches from older versions, then take over without a reload. */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(
        names
          .filter((name) => name.startsWith('livescore-') && !name.endsWith(CACHE_VERSION))
          .map((name) => caches.delete(name)),
      )
      await self.clients.claim()
    })(),
  )
})

const isAsset = (url) =>
  url.pathname.startsWith('/_app/immutable/') ||
  /\.(?:css|js|woff2?|png|jpg|jpeg|svg|webp|ico)$/i.test(url.pathname)

self.addEventListener('fetch', (event) => {
  const { request } = event

  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Navigations: network first, offline page when that fails.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request)
          // Keep a copy so a repeat visit with no connection still opens.
          const cache = await caches.open(SHELL_CACHE)
          cache.put(request, response.clone()).catch(() => {})
          return response
        } catch {
          const cache = await caches.open(SHELL_CACHE)
          const cached = await cache.match(request, { ignoreSearch: true })
          if (cached) return cached
          const offline = await cache.match('/offline.html')
          if (offline) return offline
          return new Response('You are offline.', {
            status: 503,
            headers: { 'content-type': 'text/plain; charset=utf-8' },
          })
        }
      })(),
    )
    return
  }

  // Data endpoints must be live, or absent. Never a cached score.
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/highlights')) return

  if (isAsset(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSET_CACHE)
        const cached = await cache.match(request)
        if (cached) return cached
        try {
          const response = await fetch(request)
          if (response.ok) cache.put(request, response.clone()).catch(() => {})
          return response
        } catch {
          return Response.error()
        }
      })(),
    )
  }
})
