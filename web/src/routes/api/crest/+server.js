import { error } from '@sveltejs/kit'
import { fetchCrest, rejectReason } from '#lib/server/crest'

export async function GET({ url, fetch, setHeaders }) {
  const target = url.searchParams.get('u')

  const reason = rejectReason(target)
  if (reason) error(400, reason)

  const { image, failure } = await fetchCrest(fetch, target)
  if (failure) error(502, failure)

  setHeaders({
    'content-type': image.type,
    // Crests change rarely; let the CDN hold them and the browser keep them.
    'cache-control': 'public, max-age=604800, s-maxage=2592000, immutable',
  })

  return new Response(image.body)
}
