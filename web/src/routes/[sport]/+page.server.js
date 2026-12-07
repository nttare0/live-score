import { error } from '@sveltejs/kit'
import { getSportOverview, getDayEvents, todayISO } from '#lib/server/sportsdb'
import { splitLive, groupByDay } from '#lib/sections/group-events'
import { SPORT_LIST } from '#lib/sports'

export async function load({ params }) {

  const overview = await getSportOverview(params.sport).catch(() => null)
  if (!overview) {
    error(404, 'This sport is not tracked yet.')
  }

  const { live, rest } = splitLive(overview.fixtures)
  const today = todayISO()

  const upcoming = rest.filter((e) => new Date(e.kickoff).getTime() > Date.now())
  const results = rest.filter((e) => new Date(e.kickoff).getTime() <= Date.now())
  const todayEvents = upcoming.filter((e) => e.date === today)

  return {
    sport: overview.sport,
    featured: overview.featured,
    live: [...overview.liveNow, ...live],
    today: todayEvents,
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
  }
}
