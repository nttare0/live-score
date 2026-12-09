/**
 * Crest fetching, shared by the proxy route and its diagnostic route.
 *
 * Club and franchise crests come from two third-party hosts. Serving them
 * directly from the page means a blocked, rate-limited or ad-filtered request
 * leaves an empty circle — which is what readers were seeing. Fetching them
 * through our own origin means one place to cache, one place to set a referrer
 * policy, and no dependency on the reader's network allowing a hotlink.
 *
 * Only the two providers we actually use are allowed, and only image paths, so
 * this cannot be turned into an open proxy for arbitrary URLs.
 */
const ALLOWED_HOSTS = new Set(['a.espncdn.com', 'r2.thesportsdb.com'])

// TheSportsDB appends a size segment after the file name (/abc.png/medium), so
// look for the extension anywhere in the path, not just at the end. It also
// serves event thumbnails from the same host, which the highlights cards use.
const ALLOWED_EXTENSIONS = /\.(png|jpe?g|webp|svg|gif)(\/|$)/i

const MAX_BYTES = 400_000

/** Returns a rejection reason, or null when the url is one we will fetch. */
export function rejectReason(target) {
  if (!target) return 'Missing image url.'

  let parsed
  try {
    parsed = new URL(target)
  } catch {
    return 'That image url is not valid.'
  }

  if (parsed.protocol !== 'https:' || !ALLOWED_HOSTS.has(parsed.hostname)) {
    return 'That image host is not allowed.'
  }
  if (!ALLOWED_EXTENSIONS.test(parsed.pathname)) {
    return 'That image type is not allowed.'
  }

  return null
}

/** Fetches a crest. Returns either { image } or { failure }. */
export async function fetchCrest(fetcher, target) {
  const parsed = new URL(target)

  const upstream = await fetcher(parsed.href, {
    headers: {
      accept: 'image/avif,image/webp,image/png,image/*;q=0.8',
      // Some CDNs reject requests without a referrer of their own.
      referer: `${parsed.origin}/`,
      'user-agent': 'Mozilla/5.0 (compatible; LiveScoreBot/1.0)',
    },
    signal: AbortSignal.timeout(8000),
  }).catch(() => null)

  if (!upstream || !upstream.ok) {
    return { failure: `Upstream responded ${upstream ? upstream.status : 'nothing'}.` }
  }

  const type = upstream.headers.get('content-type') || ''
  if (!type.startsWith('image/')) {
    return { failure: `Upstream sent ${type || 'no content type'}, not an image.` }
  }

  const body = await upstream.arrayBuffer()
  // A crest is never this big; anything larger is not a crest.
  if (body.byteLength > MAX_BYTES) {
    return { failure: `Upstream sent ${body.byteLength} bytes, over the crest limit.` }
  }

  return { image: { body, type, bytes: body.byteLength } }
}
