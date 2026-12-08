import { getDayBoard, getSeasonTable } from '#lib/server/sportsdb'
import { SPORT_LIST, SPORTS } from '#lib/sports'
import { dayWindow, normaliseDay, longDate } from '#lib/utils'

export async function load({ url }) {
  const day = normaliseDay(url.searchParams.get('day'))
  const today = new Date().toISOString().slice(0, 10)

  const board = await getDayBoard(day).catch(() => null)

  const competitions = board?.competitions ?? []
  const upcoming = board?.upcoming ?? []
  const recent = board?.recent ?? []

  // The table sidebar only makes sense on the football feed.
  let table = null
  try {
    const data = await getSeasonTable(SPORTS.football.primaryLeague)
    if (data.rows.length) {
      table = { league: 'Premier League', ...data, rows: data.rows.slice(0, 6) }
    }
  } catch {
    table = null
  }

  return {
    day,
    isToday: day === today,
    dayLabel: longDate(day),
    days: dayWindow(3, 5),
    competitions,
    upcoming,
    recent,
    total: board?.total ?? 0,
    liveCount: board?.live?.length ?? 0,
    hasAnything: competitions.length + upcoming.length + recent.length > 0,
    table,
    bySport: SPORT_LIST.map((sport) => ({
      slug: sport.slug,
      label: sport.label,
      leagues: sport.leagues.length,
    })),
    updatedAt: board?.updatedAt ?? new Date().toISOString(),
    failed: !board,
  }
}
