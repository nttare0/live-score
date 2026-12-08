import { error } from '@sveltejs/kit'
import { getSportBoards, groupByCompetition } from '#lib/server/sportsdb'
import { dayWindow, normaliseDay, longDate } from '#lib/utils'
import { getSport } from '#lib/sports'

export async function load({ params, url }) {
  const sport = getSport(params.sport)
  if (!sport) {
    error(404, 'We do not cover that sport yet.')
  }

  const day = normaliseDay(url.searchParams.get('day'))
  const today = new Date().toISOString().slice(0, 10)

  const overview = await getSportBoards(params.sport).catch(() => null)

  // Every fixture and result we know about for this sport, deduped.
  const all = []
  const seen = new Set()
  for (const board of overview?.boards ?? []) {
    for (const event of [...board.upcoming, ...board.results]) {
      if (event?.id && !seen.has(event.id)) {
        seen.add(event.id)
        all.push(event)
      }
    }
  }

  const onDay = all.filter((e) => e.date === day)
  const shown = new Set(onDay.map((e) => e.id))
  const upcoming = all
    .filter((e) => !shown.has(e.id) && new Date(e.kickoff).getTime() > Date.now())
    .sort((a, b) => new Date(a.kickoff) - new Date(b.kickoff))
  const recent = all
    .filter((e) => !shown.has(e.id) && new Date(e.kickoff).getTime() <= Date.now())
    .sort((a, b) => new Date(b.kickoff) - new Date(a.kickoff))

  const competitions = groupByCompetition(onDay)

  return {
    sport,
    day,
    isToday: day === today,
    dayLabel: longDate(day),
    days: dayWindow(3, 5),
    competitions,
    upcoming: groupByCompetition(upcoming),
    recent: groupByCompetition(recent),
    liveCount: all.filter((e) => e.date === day && e.status?.toLowerCase().includes('half')).length,
    hasAnything: onDay.length + upcoming.length + recent.length > 0,
    leagues: sport.leagues.map((l) => ({ id: l.id, name: l.name, country: l.country })),
    tables: (overview?.tables ?? []).map((t) => ({
      league: t.league.name,
      season: t.season,
      rows: t.rows.slice(0, 10),
    })),
    updatedAt: overview?.updatedAt ?? new Date().toISOString(),
    unavailable: !overview || overview.failed,
  }
}
