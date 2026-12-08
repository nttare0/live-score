import { json } from '@sveltejs/kit'
import { getLiveSnapshot, getTodayBoard } from '#lib/server/sportsdb'
import { SPORTS } from '#lib/sports'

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
      const events = await getLiveSnapshot(sport)
      return json({
        sport,
        updatedAt: new Date().toISOString(),
        events: dedupe(events).map(summarise),
      })
    }

    const board = await getTodayBoard()
    return json({
      updatedAt: new Date().toISOString(),
      events: dedupe(board.live).map(summarise),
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
