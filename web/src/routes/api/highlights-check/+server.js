import { json } from '@sveltejs/kit'
import { getHighlights, startOfWeek } from '#lib/server/sportsdb'

/**
 * Reports, per day, what the highlights feed returned for a week, with the
 * failure reason. The rendered page can only show the outcome, and an upstream
 * request that fails and one that legitimately has no videos look identical
 * from the outside.
 */
export async function GET({ url, fetch }) {
  const day = url.searchParams.get('day') || new Date().toISOString().slice(0, 10)
  const start = startOfWeek(day)

  const days = []
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(`${start}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + i)
    days.push(d.toISOString().slice(0, 10))
  }

  // One day through the app's own path (cache + snapshot), and one raw call to
  // upstream, so a cache miss can be told apart from an upstream failure.
  const probe = url.searchParams.get('day') || start
  const direct = await fetch(
    `https://www.thesportsdb.com/api/v1/json/123/eventshighlights.php?d=${probe}`,
    { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(9000) },
  )
    .then(async (res) => ({ status: res.status, ...(await res.json()) }))
    .catch((error) => ({ status: 'failed', message: String(error.message || error) }))

  const viaApp = await Promise.all(days.map((d) => getHighlights(d)))

  return json({
    start,
    direct: {
      day: probe,
      status: direct.status,
      message: direct.message ?? null,
      count: Array.isArray(direct.tvhighlights) ? direct.tvhighlights.length : 0,
    },
    viaApp: days.map((d, i) => ({
      day: d,
      count: viaApp[i].items.length,
      error: viaApp[i].error,
    })),
  })
}
