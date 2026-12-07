import { SPORTS, SPORT_LIST } from '#lib/sports'
import { cached, limit } from './cache'
import {
  MOCK_EVENTS,
  MOCK_TABLE,
  mockEventsForDay,
  mockNextForLeague,
  mockPastForLeague,
} from './mock-data'

/** Opt-in demo snapshot: `SPORTSDB_MOCK=1 npm run dev`. */
export const MOCK = process.env.SPORTSDB_MOCK === '1'

const BASE = 'https://www.thesportsdb.com/api/v1/json'
// Free public key documented at https://www.thesportsdb.com/documentation
const KEY = process.env.THESPORTSDB_KEY || '123'

const TTL = {
  live: 30_000,
  fixtures: 5 * 60_000,
  results: 5 * 60_000,
  table: 30 * 60_000,
}

async function get(path, params = {}) {
  if (MOCK) throw new Error('mock mode')

  const url = new URL(`${BASE}/${KEY}/${path}`)
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v)
  }

  return limit(async () => {
    const res = await fetch(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(9000),
    })
    if (!res.ok) throw new Error(`TheSportsDB ${res.status} for ${path}`)
    return res.json()
  })
}

/* ------------------------------------------------------------------ */
/* Normalisers                                                         */
/* ------------------------------------------------------------------ */

function normalizeEvent(raw, league) {
  if (!raw) return null
  const home = Number(raw.intHomeScore)
  const away = Number(raw.intAwayScore)
  const hasScore = raw.intHomeScore !== null && raw.intAwayScore !== null
  return {
    id: String(raw.idEvent),
    league: raw.strLeague || league?.name || '',
    leagueId: String(raw.idLeague || league?.id || ''),
    leagueBadge: raw.strLeagueBadge || null,
    sport: raw.strSport || '',
    season: raw.strSeason || '',
    round: raw.intRound || null,
    home: {
      name: raw.strHomeTeam || 'Home',
      short: raw.strHomeTeam || 'HOM',
      badge: raw.strHomeTeamBadge || null,
      score: Number.isFinite(home) && hasScore ? home : null,
    },
    away: {
      name: raw.strAwayTeam || 'Away',
      short: raw.strAwayTeam || 'AWY',
      badge: raw.strAwayTeamBadge || null,
      score: Number.isFinite(away) && hasScore ? away : null,
    },
    kickoff: raw.strTimestamp || `${raw.dateEvent || ''}T${raw.strTime || '00:00:00'}`,
    date: raw.dateEvent || '',
    time: raw.strTime || '',
    status: raw.strStatus || '',
    venue: raw.strVenue || '',
    city: raw.strCity || '',
    country: raw.strCountry || '',
    video: raw.strVideo || '',
    thumb: raw.strThumb || null,
    postponed: String(raw.strPostponed || '').toLowerCase() === 'yes',
  }
}

function normalizeStanding(raw) {
  const n = (v) => (v === null || v === undefined || v === '' ? 0 : Number(v))
  return {
    rank: n(raw.intRank),
    team: raw.strTeam,
    teamId: String(raw.idTeam || ''),
    badge: raw.strBadge,
    played: n(raw.intPlayed),
    won: n(raw.intWin),
    drawn: n(raw.intDraw),
    lost: n(raw.intLoss),
    goalsFor: n(raw.intGoalsFor),
    goalsAgainst: n(raw.intGoalsAgainst),
    goalDiff: n(raw.intGoalDifference),
    points: n(raw.intPoints),
    form: raw.strForm || '',
    note: raw.strDescription || '',
  }
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

export async function getEvent(eventId) {
  if (MOCK) {
    const raw = MOCK_EVENTS.find((e) => String(e.idEvent) === String(eventId))
    return raw ? normalizeEvent(raw) : null
  }
  const data = await cached(`event:${eventId}`, TTL.live, () =>
    get('lookupevent.php', { id: eventId }),
  )
  const raw = data?.events?.[0]
  return raw ? normalizeEvent(raw) : null
}

export async function getTeam(teamId) {
  if (MOCK) {
    const row = Object.values(MOCK_TABLE).flat().find((r) => String(r.idTeam) === String(teamId))
    if (!row) return null
    return {
      id: String(row.idTeam),
      name: row.strTeam,
      short: row.strTeam.slice(0, 3).toUpperCase(),
      badge: row.strBadge,
      league: 'English Premier League',
      country: 'England',
      city: 'London',
      stadium: 'Home ground',
      capacity: '60000',
      formed: '1886',
      colors: ['#EF0107', '#FFFFFF'],
      description: 'Demo profile shown because the live sports feed is in mock mode.',
      website: '',
    }
  }
  const data = await cached(`team:${teamId}`, TTL.table, () => get('lookupteam.php', { id: teamId }))
  const raw = data?.teams?.[0]
  if (!raw) return null
  return {
    id: String(raw.idTeam),
    name: raw.strTeam,
    short: raw.strTeamShort || initialsFor(raw.strTeam),
    badge: raw.strBadge,
    league: raw.strLeague,
    country: raw.strCountry,
    city: raw.strLocation || raw.strStadiumLocation || '',
    stadium: raw.strStadium || '',
    capacity: raw.strStadiumCapacity || '',
    formed: raw.intFormedYear || '',
    colors: [raw.strColour1, raw.strColour2].filter(Boolean),
    description: (raw.strDescriptionEN || '').split('\n')[0]?.slice(0, 420) || '',
    website: raw.strWebsite || '',
  }
}

export async function getTeamFixtures(teamId) {
  if (MOCK) {
    const teamName = Object.values(MOCK_TABLE)
      .flat()
      .find((r) => String(r.idTeam) === String(teamId))?.strTeam
    const own = MOCK_EVENTS.filter(
      (e) => e.strHomeTeam === teamName || e.strAwayTeam === teamName,
    ).map((e) => normalizeEvent(e))
    return {
      next: own.filter((e) => new Date(e.kickoff).getTime() > Date.now()),
      recent: own.filter((e) => new Date(e.kickoff).getTime() <= Date.now()),
    }
  }
  const [next, last] = await Promise.allSettled([
    cached(`team-next:${teamId}`, TTL.fixtures, () => get('eventsnext.php', { id: teamId })),
    cached(`team-last:${teamId}`, TTL.results, () => get('eventslast.php', { id: teamId })),
  ])
  const pick = (r) => (r.status === 'fulfilled' ? (r.value?.events || []).map((e) => normalizeEvent(e)) : [])
  return { next: pick(next), recent: pick(last) }
}

function initialsFor(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

/** Fixtures + results for a league. The free tier returns one event per call. */
export async function getLeagueEvents(leagueId, kind = 'next') {
  if (MOCK) {
    const league = findLeague(leagueId)
    const raw = kind === 'past' ? mockPastForLeague(leagueId) : mockNextForLeague(leagueId)
    return raw.map((e) => normalizeEvent(e, league))
  }
  const path = kind === 'past' ? 'eventspastleague.php' : 'eventsnextleague.php'
  const data = await cached(`events:${path}:${leagueId}`, TTL.fixtures, () =>
    get(path, { id: leagueId }),
  )
  const league = findLeague(leagueId)
  return (data?.events || []).map((e) => normalizeEvent(e, league)).filter(Boolean)
}

export async function getLeagueTable(leagueId, season) {
  if (MOCK) return (MOCK_TABLE[leagueId] || []).map(normalizeStanding).sort((a, b) => a.rank - b.rank)
  return cached(`table:${leagueId}:${season || 'current'}`, TTL.table, async () => {
    const data = await get('lookuptable.php', { l: leagueId, s: season })
    const rows = (data?.table || []).map(normalizeStanding)
    return rows.sort((a, b) => a.rank - b.rank)
  })
}

export async function getSeasonTable(leagueId) {
  if (MOCK) {
    const rows = (MOCK_TABLE[leagueId] || []).map(normalizeStanding).sort((a, b) => a.rank - b.rank)
    if (!rows.length) return { season: '2026-2027', rows: [] }
    return { season: '2026-2027', rows }
  }
  // Probe the last few completed seasons: the free tier often lags the live one.
  const now = new Date()
  const year = now.getUTCMonth() >= 6 ? now.getUTCFullYear() : now.getUTCFullYear() - 1
  const seasons = [`${year}-${year + 1}`, `${year - 1}-${year}`, `${year - 2}-${year - 1}`]
  for (const season of seasons) {
    const rows = await getLeagueTable(leagueId, season)
    if (rows.length) return { season, rows }
  }
  const rows = await getLeagueTable(leagueId)
  return { season: rows[0]?.season || 'current', rows }
}

/** Events on a given day, optionally filtered by a sport name (TheSportsDB filter). */
export async function getDayEvents(day, sportName) {
  if (MOCK) {
    return MOCK_EVENTS.filter((e) => (sportName ? e.strSport === sportName : true)).map((e) =>
      normalizeEvent(e),
    )
  }
  const data = await cached(`day:${day}:${sportName || 'all'}`, TTL.fixtures, () =>
    get('eventsday.php', { d: day, s: sportName }),
  )
  return (data?.events || []).map((e) => normalizeEvent(e)).filter(Boolean)
}

export function findLeague(leagueId) {
  for (const sport of SPORT_LIST) {
    const league = sport.leagues.find((l) => l.id === String(leagueId))
    if (league) return { ...league, sport: sport.slug }
  }
  return null
}

/**
 * Everything the landing dashboard needs for one sport:
 * featured live-or-next match, the fixture board and the standings.
 */
export async function getSportOverview(slug) {
  const sport = SPORTS[slug]
  if (!sport) return null

  const [upcoming, recent] = await Promise.all([
    getLeagueEvents(sport.primaryLeague, 'next'),
    getLeagueEvents(sport.primaryLeague, 'past'),
  ])

  const starters = sport.leagues.slice(0, 3)
  const [dayEvents, tables] = await Promise.all([
    getDayEvents(todayISO(), sport.apiSport).catch(() => []),
    Promise.all(
      starters.filter((l) => l.table).map(async (l) => {
        try {
          return { league: l, ...(await getSeasonTable(l.id)) }
        } catch {
          return null
        }
      }),
    ),
  ])

  const liveNow = dayEvents.filter((e) => isLive(e))

  return {
    sport,
    fixtures: mergeFixtures(upcoming, recent),
    liveNow,
    featured: pickFeatured(liveNow, upcoming, recent),
    tables: tables.filter(Boolean),
    updatedAt: new Date().toISOString(),
  }
}

export function pickFeatured(liveNow, upcoming, recent) {
  if (liveNow?.length) return liveNow[0]
  if (upcoming?.length) return upcoming[0]
  if (recent?.length) return recent[0]
  return null
}

/** A match is treated as live when it starts within the last 3 hours and has a score. */
export function isLive(event) {
  if (!event) return false
  const status = String(event.status || '').toUpperCase()
  if (['FT', 'AET', 'PEN', 'FINISHED', 'POSTP', 'CANC'].includes(status)) return false
  if (event.home.score === null || event.away.score === null) return false
  const kickoff = new Date(event.kickoff)
  if (Number.isNaN(kickoff.getTime())) return false
  const minutes = (Date.now() - kickoff.getTime()) / 60000
  return minutes > -5 && minutes < 200
}

export function matchMinute(event) {
  const kickoff = new Date(event?.kickoff || '')
  if (Number.isNaN(kickoff.getTime())) return null
  return Math.floor((Date.now() - kickoff.getTime()) / 60000)
}

export function mergeFixtures(next = [], past = []) {
  const map = new Map()
  for (const event of [...next, ...past]) map.set(event.id, event)
  return [...map.values()].sort((a, b) => new Date(a.kickoff) - new Date(b.kickoff))
}

export function todayISO(timeZone = 'UTC') {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date())
}

/** Cross-sport headline feed used on the landing page. */
export async function getHeadlines() {
  if (MOCK) return MOCK_EVENTS.map((e) => normalizeEvent(e))
  const day = todayISO()
  const sports = ['Soccer', 'Basketball', 'Tennis', 'Cricket', 'Baseball', 'Ice Hockey']
  const results = await Promise.allSettled(sports.map((s) => getDayEvents(day, s)))
  const events = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
  const seen = new Set()
  const unique = events.filter((e) => {
    if (!e?.id || seen.has(e.id)) return false
    seen.add(e.id)
    return true
  })
  return unique
}
