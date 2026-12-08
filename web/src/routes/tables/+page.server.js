import { TABLE_LEAGUES, loadTable } from '#lib/server/league-data'

export async function load() {
  // Load the top of every table in parallel; a league that fails shows as
  // unavailable rather than disappearing.
  const entries = await Promise.all(
    TABLE_LEAGUES.map(async (league) => {
      const table = await loadTable(league).catch(() => null)
      return {
        slug: league.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        name: league.name,
        country: league.country,
        sport: league.sport,
        season: table?.season || '',
        provider: table?.provider || null,
        top: table ? table.rows.slice(0, 5) : [],
        groupLabel: table?.groups?.length ? table.groups[0].name : '',
        available: Boolean(table && table.rows.length),
      }
    }),
  )

  const sports = [...new Set(TABLE_LEAGUES.map((l) => l.sport))]
  return {
    entries,
    sports,
    updatedAt: new Date().toISOString(),
  }
}
