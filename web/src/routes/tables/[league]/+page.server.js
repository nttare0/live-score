import { error } from '@sveltejs/kit'
import { TABLE_LEAGUES, loadTable, loadHistory, slugify } from '#lib/server/league-data'

export async function load({ params }) {
  const league = TABLE_LEAGUES.find((l) => slugify(l.name) === params.league)
  if (!league) {
    error(404, 'No table for that competition.')
  }

  const [table, history] = await Promise.all([
    loadTable(league).catch(() => null),
    loadHistory(league, 5).catch(() => []),
  ])

  const rows = table?.rows ?? []
  // Grouped sports repeat their rows inside `groups`; fill those too so the
  // team links work in the per-conference tables.
  const withPath = (r) => ({ ...r, espnPath: league.espn })
  const groups = (table?.groups ?? []).map((g) => ({ ...g, rows: g.rows.map(withPath) }))

  return {
    league: { name: league.name, country: league.country, sport: league.sport },
    slug: slugify(league.name),
    season: table?.season ?? '',
    provider: table?.provider ?? null,
    extraProvider: table?.extraProvider ?? null,
    groups,
    rankedOnPoints: table?.rankedOnPoints ?? true,
    rows,
    // Convenience slices the page renders as a leaders strip.
    bestAttack: [...rows].sort((a, b) => (b.goalsFor ?? 0) - (a.goalsFor ?? 0)).slice(0, 3),
    bestDefence: [...rows]
      .filter((r) => r.goalsAgainst !== null)
      .sort((a, b) => (a.goalsAgainst ?? 0) - (b.goalsAgainst ?? 0))
      .slice(0, 3),
    history,
    available: rows.length > 0,
    // Every other table, for the switcher.
    others: TABLE_LEAGUES.filter((l) => l.sport === league.sport && l.name !== league.name).map((l) => ({
      name: l.name,
      slug: slugify(l.name),
    })),
  }
}
