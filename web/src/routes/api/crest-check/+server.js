import { json } from '@sveltejs/kit'
import { fetchCrest, rejectReason } from '#lib/server/crest'

/**
 * Tells us whether a crest can actually be fetched from the deployment's own
 * network, with the failure reason in plain text. The image route can only
 * answer in pixels, which is hard to read from a terminal.
 */
export async function GET({ url, fetch }) {
  const target = url.searchParams.get('u')

  const reason = rejectReason(target)
  if (reason) return json({ ok: false, stage: 'validate', reason }, { status: 400 })

  const { image, failure } = await fetchCrest(fetch, target)
  if (failure) return json({ ok: false, stage: 'fetch', reason: failure }, { status: 502 })

  return json({
    ok: true,
    type: image.type,
    bytes: image.bytes,
    preview: image.type.startsWith('image/') && image.type !== 'image/svg+xml'
      ? `/api/crest?u=${encodeURIComponent(target)}`
      : null,
  })
}
