/**
 * One place for the bits of the page that have to be absolute URLs: the
 * canonical link and the social preview tags. Every page shares these, so
 * they live here rather than being repeated in each route's `<svelte:head>`.
 *
 * `origin` is the address the site is actually shared and indexed under. The
 * Vercel preview hostnames change per deployment, so they are deliberately not
 * used — a share card pointing at a throwaway preview URL would break as soon
 * as it was replaced.
 */
export const SITE = {
  name: 'LiveScore',
  origin: 'https://live-score-pi.vercel.app',
  image: '/og-image.png',
  imageWidth: 1200,
  imageHeight: 630,
  imageAlt: 'LiveScore — live scores, fixtures and tables',
  description:
    'Football, basketball, tennis, cricket, baseball and hockey scores, fixtures and tables, from open sports data.',
}

/** Absolute URL for a path on the canonical origin. */
export function absolute(pathname) {
  return `${SITE.origin}${pathname.startsWith('/') ? pathname : `/${pathname}`}`
}

/**
 * The canonical form of a page URL: its path plus query string, on the
 * canonical origin. The query string matters here — `/?day=…` is a different
 * day and `/highlights?week=1` a different view — so it is kept as it is.
 */
export function canonicalFor(url) {
  // Self-referencing: the page's own address, query string included.
  return absolute(`${url.pathname}${url.search}`)
}
