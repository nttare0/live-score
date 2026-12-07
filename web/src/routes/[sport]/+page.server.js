import { error } from '@sveltejs/kit'
import { getSportBoards } from '#lib/server/sportsdb'
import { groupByDay } from '#lib/sections/group-events'
import { SPORT_LIST, getSport } from '#lib/sports'

export async function load({ params }) {
  const sport = getSport(params.sport)
  if (!sport) {
    error(404, 'We do not cover that sport yet.')
  }

  const overview = await getSportBoards(params.sport).catch(() => null)

  const boards = (overview?.boards ?? []).map((board) => ({
    id: board.league.id,
    league: board.league,
    live: board.upcoming.filter(
      (e) => e.home.score !== null && !['FT', 'AET', 'PEN'].includes(String(e.status).toUpperCase()),
    ),
    upcoming: groupByDay(board.upcoming.filter((e) => new Date(e.kickoff).getTime() > Date.now())),
    results: groupByDay(board.results).slice(-1),
    empty: board.upcoming.length === 0 && board.results.length === 0,
  }))

  return {
    sport,
    boards,
    tables: (overview?.tables ?? []).map((t) => ({
      league: t.league.name,
      season: t.season,
      rows: t.rows.slice(0, 10),
    })),
    sports: SPORT_LIST.map((s) => ({ slug: s.slug, label: s.label })),
    updatedAt: overview?.updatedAt ?? new Date().toISOString(),
    unavailable: !overview || overview.failed,
  }
}
