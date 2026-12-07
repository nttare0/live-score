import { getHeadlines, getSeasonTable, getLeagueEvents, todayISO } from '#lib/server/sportsdb'
import { SPORTS } from '#lib/sports'
import { splitLive, groupByDay } from '#lib/sections/group-events'

export async function load() {

  let events = []
  try {
    events = await getHeadlines()
  } catch {
    events = []
  }
  // An empty feed means the upstream request failed or returned nothing usable.
  const failed = events.length === 0

  const { live, rest } = splitLive(events)
  const today = todayISO()

  const todays = rest.filter((e) => e.date === today)
  const upcoming = rest.filter((e) => new Date(e.kickoff).getTime() > Date.now())
  const results = rest.filter((e) => new Date(e.kickoff).getTime() <= Date.now() && !todays.includes(e))

  let table = null
  try {
    const data = await getSeasonTable(SPORTS.football.primaryLeague)
    table = {
      league: 'Premier League',
      ...data,
      rows: data.rows.filter((row) => row.rank <= 12),
    }
  } catch {
    table = null
  }

  let featured = live[0] ?? todays[0] ?? upcoming[0] ?? null

  const bySport = {}
  for (const [slug, sport] of Object.entries(SPORTS)) {
    bySport[slug] = events.filter((e) => e.sport === sport.apiSport).length
  }

  return {
    featured,
    live,
    today: todays,
    upcoming: groupByDay(upcoming).slice(0, 2),
    results: groupByDay(results).slice(-2),
    table,
    bySport,
    failed,
    updatedAt: new Date().toISOString(),
  }
}
