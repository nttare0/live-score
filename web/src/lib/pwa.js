/**
 * Registration for the service worker.
 *
 * Only in production builds: a worker in `vite dev` caches modules that the dev
 * server rewrites on every save, which produces confusing stale pages. The dev
 * server also serves a fresh worker script on every request, so registering
 * there would fight HMR for no benefit.
 *
 * Failure is swallowed on purpose. A browser without service workers, or a
 * private window that refuses them, must still get a working app — the worker
 * only adds installation and offline reading on top.
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD) return
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Nothing to do: the app works without it.
    })
  })
}
