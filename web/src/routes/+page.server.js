import { getTodayBoard, getSeasonTable } from '#lib/server/sportsdb'
import { groupByDay } from '#lib/sections/group-events'
import { SPORT_LIST, SPORTS } from '#lib/sports'
import { formatTime } from '#lib/utils'

export async function load() {
  const board = await getTodayBoard().catch(() => null)

  const live = board?.live ?? []
  const todays = board?.todayEvents ?? []

  // "Upcoming" is the next real fixture in every tracked league, one row each.
  const nextUp = (board?.boards ?? [])
    .map((b) => b.upcoming.find((e) => new Date(e.kickoff).getTime() > Date.now()))
    .filter(Boolean)
    .sort((a, b) => new Date(a.kickoff) - new Date(b.kickoff))
    .slice(0, 8)

  const latest = (board?.results ?? [])
    .filter((e) => e.home.score !== null)
    .sort((a, b) => new Date(b.kickoff) - new Date(a.kickoff))
    .slice(0, 6)

  let table = null
  try {
    const data = await getSeasonTable(SPORTS.football.primaryLeague)
    if (data.rows.length) {
      table = { league: 'Premier League', ...data, rows: data.rows.slice(0, 8) }
    }
  } catch {
    table = null
  }

  const featured = live[0] ?? nextUp[0] ?? latest[0] ?? null

  const bySport = SPORT_LIST.map((sport) => ({
    slug: sport.slug,
    label: sport.label,
    blurb: sport.blurb,
    count: (board?.boards ?? []).filter((b) => b.league.sport === sport.slug).length,
    leagues: sport.leagues.length,
  }))

  return {
    featured,
    live,
    today: groupByDay(todays).slice(0, 3),
    todayCount: todays.length,
    nextUp,
    latest,
    table,
    bySport,
    updatedAt: board?.updatedAt ?? new Date().toISOString(),
    failed: !board || board.failed,
  }
}
