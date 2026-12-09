import { error } from '@sveltejs/kit'
import { getTeam, getTeamFixtures } from '#lib/server/sportsdb'
import { espnTeam, espnTeamSchedule } from '#lib/server/fixtures'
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

/**
 * ESPN team ids are ambiguous on their own — id 83 is a different club in every
 * league — so the sport path travels in the slug as `soccer~esp.1-83`, the same
 * way match ids carry it.
 */
function readEspnTeam(slug) {
  const cut = slug.lastIndexOf('-')
  if (cut <= 0) return null
  const head = slug.slice(0, cut)
  const id = slug.slice(cut + 1)
  if (!head.includes('~') || !/^\d+$/.test(id)) return null
  return { path: head.replaceAll('~', '/'), teamId: id }
}

function orderFixtures(events) {
  const { live, rest } = splitLive(events)
  const upcoming = rest.filter((e) => new Date(e.kickoff).getTime() > Date.now())
  const results = rest
    .filter((e) => new Date(e.kickoff).getTime() <= Date.now())
    .sort((a, b) => new Date(b.kickoff) - new Date(a.kickoff))
  return { live, upcoming, results }
}

export async function load({ params }) {
  const raw = params.slug

  const espn = readEspnTeam(raw)
  if (espn) {
    const [team, events] = await Promise.all([
      espnTeam(espn.path, espn.teamId).catch(() => null),
      espnTeamSchedule(espn.path, espn.teamId).catch(() => []),
    ])
    if (!team) error(404, 'That team was not found in the sports data source.')

    const { live, upcoming, results } = orderFixtures(events)
    return {
      team,
      live,
      upcoming: groupByDay(upcoming),
      results: groupByDay(results),
      updatedAt: new Date().toISOString(),
    }
  }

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

  // A team page is a read of two remote feeds; if they both fail we still show
  // the profile with its empty states rather than a 500.
  const { next, recent } = await getTeamFixtures(team.id).catch(() => ({ next: [], recent: [] }))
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
