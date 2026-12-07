import { error } from '@sveltejs/kit'
import { getTeam, getTeamFixtures } from '#lib/server/sportsdb'
import { groupByDay, splitLive } from '#lib/sections/group-events'

/** Accepts a numeric team id, or a team name as a convenience. */
async function resolveTeam(slug) {
  const cleaned = decodeURIComponent(slug).replace(/-/g, ' ')
  if (/^\d+$/.test(cleaned)) return getTeam(cleaned)
  return null
}

export async function load({ params }) {

  const cleaned = decodeURIComponent(params.slug)
  if (!/^\d+$/.test(cleaned)) {
    error(
      404,
      'That team link is not valid. Open a team from a standings table to load its profile.',
    )
  }

  const team = await resolveTeam(params.slug).catch(() => null)
  if (!team) {
    error(404, 'That team was not found in the sports data source.')
  }

  const { next, recent } = await getTeamFixtures(team.id)
  const { live, rest } = splitLive([...next, ...recent])
  const upcoming = rest.filter((e) => new Date(e.kickoff).getTime() > Date.now())
  const results = rest.filter((e) => new Date(e.kickoff).getTime() <= Date.now())

  return {
    team,
    live,
    upcoming: groupByDay(upcoming),
    results: groupByDay(results),
    updatedAt: new Date().toISOString(),
  }
}
