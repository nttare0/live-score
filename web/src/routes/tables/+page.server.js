import { TABLE_LEAGUES, loadTable } from '#lib/server/league-data'

export async function load() {
  // Load the top of every table in parallel; a league that fails shows as
  // unavailable rather than disappearing.
  const entries = await Promise.all(
    TABLE_LEAGUES.map(async (league) => {
      const table = await loadTable(league).catch(() => null)
      // Grouped sports publish one table per conference. The card must show one
      // group's top, not a mixture of both, and rank within that group.
      const group = table?.groups?.length ? table.groups[0] : null
      const rows = group ? group.rows : (table?.rows ?? [])
      return {
        slug: league.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        name: league.name,
        country: league.country,
        sport: league.sport,
        season: table?.season || '',
        provider: table?.provider || null,
        top: rows.slice(0, 5),
        groupLabel: group?.name || '',
        rankedOnPoints: table?.rankedOnPoints ?? true,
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
