import { error } from '@sveltejs/kit'
import { getTeam, getTeamFixtures } from '#lib/server/sportsdb'
import { groupByDay, splitLive } from '#lib/sections/group-events'

/** Well-known clubs, so a name in the URL still lands on a real profile. */
const KNOWN_TEAMS = {
  arsenal: '133604',
}

/** Accepts a numeric team id, or a team name as a convenience. */
async function resolveTeam(slug) {
  const cleaned = decodeURIComponent(slug).replace(/-/g, ' ').trim()
  if (/^\d+$/.test(cleaned)) return getTeam(cleaned)
  return null
}

export async function load({ params }) {

  const raw = decodeURIComponent(params.slug).trim()
  const teamId = /^\d+$/.test(raw)
    ? raw
    : KNOWN_TEAMS[raw.toLowerCase().replace(/\s+/g, '-')] ?? KNOWN_TEAMS[raw.toLowerCase()]

  if (!teamId) {
    error(
      404,
      'That team link is not valid. Open a team from a standings table to load its profile.',
    )
  }

  const team = await resolveTeam(teamId).catch(() => null)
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
