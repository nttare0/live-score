import { json } from '@sveltejs/kit'
import { getSportOverview, getHeadlines } from '#lib/server/sportsdb'
import { SPORTS } from '#lib/sports'
import { splitLive } from '#lib/sections/group-events'

/**
 * Polled by the browser every 20s to keep scores moving without a full reload.
 * GET /api/live            -> all live events across sports
 * GET /api/live?sport=football -> live + featured for one sport
 */
export async function GET({ url, setHeaders }) {
  setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=15, stale-while-revalidate=30' })

  const sport = url.searchParams.get('sport')

  try {
    if (sport && SPORTS[sport]) {
      const overview = await getSportOverview(sport)
      const { live } = splitLive(overview.fixtures)
      const events = dedupe([...overview.liveNow, ...live])
      return json({
        sport,
        updatedAt: new Date().toISOString(),
        events: events.map(summarise),
      })
    }

    const headlines = await getHeadlines()
    const { live } = splitLive(headlines)
    return json({
      updatedAt: new Date().toISOString(),
      events: live.map(summarise),
    })
  } catch (err) {
    return json({ error: 'upstream_unavailable', detail: String(err?.message || err) }, { status: 502 })
  }
}

function dedupe(events) {
  const map = new Map()
  for (const e of events) if (e?.id) map.set(e.id, e)
  return [...map.values()]
}

function summarise(event) {
  return {
    id: event.id,
    league: event.league,
    sport: event.sport,
    home: { name: event.home.name, score: event.home.score, badge: event.home.badge },
    away: { name: event.away.name, score: event.away.score, badge: event.away.badge },
    kickoff: event.kickoff,
    status: event.status,
  }
}
