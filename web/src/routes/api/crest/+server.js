import { error } from '@sveltejs/kit'

/**
 * Crest proxy.
 *
 * Club and franchise crests come from two third-party hosts. Serving them
 * directly from the page means a blocked, rate-limited or ad-filtered request
 * leaves an empty circle — which is what readers were seeing. Fetching them
 * through this route puts the image on our own origin: one place to cache, one
 * place to set a referrer policy, and no dependency on the reader's network
 * allowing a hotlink.
 *
 * Only the two providers we actually use are allowed, and only image paths, so
 * this cannot be turned into an open proxy for arbitrary URLs.
 */
const ALLOWED_HOSTS = new Set(['a.espncdn.com', 'r2.thesportsdb.com'])
const ALLOWED_EXTENSIONS = /\.(png|jpe?g|webp|svg|gif)$/i

export async function GET({ url, fetch, setHeaders }) {
  const target = url.searchParams.get('u')
  if (!target) error(400, 'Missing image url.')

  let parsed
  try {
    parsed = new URL(target)
  } catch {
    error(400, 'That image url is not valid.')
  }

  if (parsed.protocol !== 'https:' || !ALLOWED_HOSTS.has(parsed.hostname)) {
    error(400, 'That image host is not allowed.')
  }
  if (!ALLOWED_EXTENSIONS.test(parsed.pathname)) {
    error(400, 'That image type is not allowed.')
  }

  const upstream = await fetch(parsed.href, {
    headers: {
      accept: 'image/avif,image/webp,image/png,image/*;q=0.8',
      // Some CDNs reject requests without a referrer of their own.
      referer: `${parsed.origin}/`,
      'user-agent': 'Mozilla/5.0 (compatible; LiveScoreBot/1.0)',
    },
    signal: AbortSignal.timeout(8000),
  }).catch(() => null)

  if (!upstream || !upstream.ok) {
    error(502, 'That crest could not be fetched.')
  }

  const type = upstream.headers.get('content-type') || ''
  if (!type.startsWith('image/')) {
    error(502, 'That crest was not an image.')
  }

  const body = await upstream.arrayBuffer()
  // A crest is never this big; anything larger is not a crest.
  if (body.byteLength > 400_000) {
    error(502, 'That crest was too large.')
  }

  setHeaders({
    'content-type': type,
    // Crests change rarely; let the CDN hold them and the browser keep them.
    'cache-control': 'public, max-age=604800, s-maxage=2592000, immutable',
  })

  return new Response(body)
}
