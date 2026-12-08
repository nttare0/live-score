import { loadDayFeed, groupByCompetition, loadTable, TABLE_LEAGUES } from '#lib/server/league-data'
import { SPORT_LIST } from '#lib/sports'
import { dayWindow, normaliseDay, longDate } from '#lib/utils'

export async function load({ url }) {
  const day = normaliseDay(url.searchParams.get('day'))
  const today = new Date().toISOString().slice(0, 10)

  const feed = await loadDayFeed({ day }).catch(() => ({ events: [], provider: null }))
  const events = feed.events ?? []

  const competitions = groupByCompetition(events.filter((e) => e.date === day))
  const shown = new Set(events.filter((e) => e.date === day).map((e) => e.id))
  const now = Date.now()
  const upcoming = groupByCompetition(
    events
      .filter((e) => !shown.has(e.id) && new Date(e.kickoff).getTime() > now)
      .sort((a, b) => new Date(a.kickoff) - new Date(b.kickoff)),
  )
  const recent = groupByCompetition(
    events
      .filter((e) => !shown.has(e.id) && new Date(e.kickoff).getTime() <= now)
      .sort((a, b) => new Date(b.kickoff) - new Date(a.kickoff)),
  )

  // The table sidebar only makes sense on the football feed.
  const premier = TABLE_LEAGUES.find((l) => l.name === 'Premier League')
  const fullTable = await loadTable(premier).catch(() => null)
  const table = fullTable?.rows.length
    ? { league: fullTable.league, season: fullTable.season, rows: fullTable.rows.slice(0, 6) }
    : null

  return {
    day,
    isToday: day === today,
    dayLabel: longDate(day),
    days: dayWindow(3, 5),
    competitions,
    upcoming,
    recent,
    total: events.filter((e) => e.date === day).length,
    liveCount: events.filter((e) => e.date === day && e.status === 'live').length,
    hasAnything: competitions.length + upcoming.length + recent.length > 0,
    table,
    bySport: SPORT_LIST.map((sport) => ({
      slug: sport.slug,
      label: sport.label,
      leagues: sport.leagues.length,
    })),
    provider: feed.providerLabel || '',
    updatedAt: new Date().toISOString(),
    failed: events.length === 0,
  }
}
