import { error } from '@sveltejs/kit'
import { getSportOverview } from '#lib/server/sportsdb'
import { splitLive, groupByDay } from '#lib/sections/group-events'
import { SPORT_LIST, getSport } from '#lib/sports'

export async function load({ params }) {
  // Unknown route segment -> genuine 404. Known sport + upstream failure must
  // still render the page, otherwise a flaky feed would look like a missing page.
  const sport = getSport(params.sport)
  if (!sport) {
    error(404, 'This sport is not tracked yet.')
  }

  const overview = await getSportOverview(params.sport).catch(() => null)

  if (!overview) {
    return {
      sport,
      featured: null,
      live: [],
      today: [],
      upcoming: [],
      results: [],
      tables: [],
      sports: SPORT_LIST.map((s) => ({ slug: s.slug, label: s.label })),
      updatedAt: new Date().toISOString(),
      unavailable: true,
    }
  }

  const { live, rest } = splitLive(overview.fixtures)
  const now = Date.now()

  const upcoming = rest.filter((e) => new Date(e.kickoff).getTime() > now)
  const results = rest.filter((e) => new Date(e.kickoff).getTime() <= now)

  return {
    sport: overview.sport,
    featured: overview.featured,
    live: [...overview.liveNow, ...live],
    today: upcoming.filter((e) => e.date === todayISO()),
    upcoming: groupByDay(upcoming).slice(0, 4),
    results: groupByDay(results).slice(-2),
    tables: overview.tables
      .map((t) => ({
        league: t.league.name,
        season: t.season,
        rows: t.rows.slice(0, 12),
      }))
      .filter((t) => t.rows.length > 0),
    sports: SPORT_LIST.map((s) => ({ slug: s.slug, label: s.label })),
    updatedAt: overview.updatedAt,
    unavailable: false,
  }
}

function todayISO() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC' }).format(new Date())
}
