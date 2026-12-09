import { SPORTS, SPORT_LIST, LEAGUES, PRIMARY_LEAGUES, getLeague } from '#lib/sports'
import { isLive, isFinished, isPostponed, statusLabel } from '#lib/utils'
import { cached, limit } from './cache'

const BASE = 'https://www.thesportsdb.com/api/v1/json'
// Free public key documented at https://www.thesportsdb.com/documentation
const KEY = process.env.SPORTSDB_KEY || process.env.THESPORTSDB_KEY || '123'

const TTL = {
  live: 60_000,
  fixtures: 10 * 60_000,
  results: 10 * 60_000,
  table: 60 * 60_000,
}

/**
 * Committed snapshot of real, previously fetched API responses.
 * TheSportsDB's free tier is frequently rate limited or briefly unreachable;
 * when that happens we serve the last real payload instead of an empty board.
 * This file contains nothing synthetic: it is the upstream JSON, verbatim.
 */
import { SNAPSHOT } from './snapshot'

function snapshotFor(path, params = {}) {
  const key = `${path}?${new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ).toString()}`
  return SNAPSHOT[key] ?? null
}

async function get(path, params = {}) {
  const url = new URL(`${BASE}/${KEY}/${path}`)
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v)
  }

  /**
   * The free tier answers HTTP 200 with `{"events":null}` / `{"table":null}`
   * when it is throttled, so an empty payload is treated as a miss and the
   * cached real response is used instead.
   */
  const isEmpty = (payload) => {
    if (!payload || typeof payload !== 'object') return true
    const values = Object.values(payload)
    return values.length === 0 || values.every((v) => v === null || v === undefined)
  }

  try {
    const payload = await limit(async () => {
      const res = await fetch(url, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(9000),
      })
      if (!res.ok) throw new Error(`TheSportsDB ${res.status} for ${path}`)
      return res.json()
    })
    if (isEmpty(payload)) {
      const fallback = snapshotFor(path, params)
      if (fallback) return fallback
    }
    return payload
  } catch (cause) {
    const fallback = snapshotFor(path, params)
    if (fallback) return fallback
    throw cause
  }
}

/* ------------------------------------------------------------------ */
/* Normalisers                                                         */
/* ------------------------------------------------------------------ */

/**
 * Some upstream rows describe a tennis match in `strEvent` ("Masters Cup
 * Zverev vs Alcaraz") with no `strHomeTeam` / `strAwayTeam` at all. Inventing
 * "Home" and "Away" there would be fabricated data, so those rows are dropped:
 * a missing match is honest, a made-up one is not.
 */
function eventParticipants(raw) {
  const home = (raw.strHomeTeam || '').trim()
  const away = (raw.strAwayTeam || '').trim()
  if (home && away) return { home, away }

  // Only recover names the payload genuinely contains.
  const [, matchup] = (raw.strEvent || '').split(/\s+vs?\.?\s+/i)
  if (home && matchup) return { home, away: matchup.trim() }
  if (away && matchup) return { home: matchup.trim(), away }

  return null
}

function normalizeEvent(raw, league) {
  if (!raw) return null
  const participants = eventParticipants(raw)
  if (!participants) return null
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
      id: raw.idHomeTeam ? String(raw.idHomeTeam) : '',
      name: participants.home,
      short: participants.home,
      badge: raw.strHomeTeamBadge || null,
      score: Number.isFinite(home) && hasScore ? home : null,
    },
    away: {
      id: raw.idAwayTeam ? String(raw.idAwayTeam) : '',
      name: participants.away,
      short: participants.away,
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

/**
 * TheSportsDB serves the same crest at /tiny, /small, /medium and /large.
 * The feed defaults to /tiny, which is too soft once a phone scales it to 20px
 * on a 2x-or-denser screen. Ask for /medium, and leave anything that is not one
 * of those size suffixes alone.
 */
function upgradeBadge(url) {
  if (!url) return url
  return String(url).replace(/\/(tiny|small)(\/)?$/i, '/medium')
}

function normalizeStanding(raw) {
  const n = (v) => (v === null || v === undefined || v === '' ? 0 : Number(v))
  return {
    rank: n(raw.intRank),
    team: raw.strTeam,
    teamId: String(raw.idTeam || ''),
    badge: upgradeBadge(raw.strBadge),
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
  const data = await cached(`event:${eventId}`, TTL.live, () =>
    get('lookupevent.php', { id: eventId }),
  )
  const raw = data?.events?.[0]
  return raw ? normalizeEvent(raw) : null
}

export async function getTeam(teamId) {
  const data = await cached(`team:${teamId}`, TTL.table, () => get('lookupteam.php', { id: teamId }))
  const raw = data?.teams?.[0]
  if (!raw) return null
  return {
    id: String(raw.idTeam),
    name: raw.strTeam,
    short: raw.strTeamShort || initialsFor(raw.strTeam),
    badge: upgradeBadge(raw.strBadge),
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
  const [next, last] = await Promise.allSettled([
    cached(`team-next:${teamId}`, TTL.fixtures, () => get('eventsnext.php', { id: teamId })),
    cached(`team-last:${teamId}`, TTL.results, () => get('eventslast.php', { id: teamId })),
  ])
  // eventslast.php answers with `results`, every other fixture endpoint with `events`.
  const pick = (r) =>
    r.status === 'fulfilled'
      ? (r.value?.events || r.value?.results || []).map((e) => normalizeEvent(e)).filter(Boolean)
      : []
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
  const path = kind === 'past' ? 'eventspastleague.php' : 'eventsnextleague.php'
  const data = await cached(`events:${path}:${leagueId}`, TTL.fixtures, () =>
    get(path, { id: leagueId }),
  )
  const league = findLeague(leagueId)
  return (data?.events || []).map((e) => normalizeEvent(e, league)).filter(Boolean)
}

export async function getLeagueTable(leagueId, season) {
  return cached(`table:${leagueId}:${season || 'current'}`, TTL.table, async () => {
    const data = await get('lookuptable.php', { l: leagueId, s: season })
    const rows = (data?.table || []).map(normalizeStanding)
    return rows.sort((a, b) => a.rank - b.rank)
  })
}

export async function getSeasonTable(leagueId) {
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
  const data = await cached(`day:${day}:${sportName || 'all'}`, TTL.fixtures, () =>
    get('eventsday.php', { d: day, s: sportName }),
  )
  return (data?.events || []).map((e) => normalizeEvent(e)).filter(Boolean)
}

export function findLeague(leagueId) {
  return getLeague(leagueId)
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

  const starters = sport.leagues.slice(0, 4)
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

/**
 * Status handling is shared with the UI so the server and the browser never
 * disagree about whether a match is live.
 */
export { isLive, isFinished, isPostponed, statusLabel }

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
export async function getLiveSnapshot(slug) {
  const sport = SPORTS[slug]
  if (!sport) return []
  const boards = await Promise.all(
    sport.leagues.slice(0, 3).map((l) => getLeagueBoard(l.id).catch(() => null)),
  )
  return boards
    .filter(Boolean)
    .flatMap((b) => [...b.upcoming, ...b.results])
    .filter((e) => isLive(e))
}

export async function getHeadlines() {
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


/**
 * Fixtures for one specific competition. This is the primary view: every row on
 * every page comes from a named, real league rather than a loosely filtered
 * cross-sport grab bag.
 */
export async function getLeagueBoard(leagueId) {
  const league = getLeague(leagueId)
  if (!league) return null

  const [next, past] = await Promise.all([
    getLeagueEvents(leagueId, 'next').catch(() => []),
    getLeagueEvents(leagueId, 'past').catch(() => []),
  ])

  return {
    league,
    upcoming: next,
    results: past,
    updatedAt: new Date().toISOString(),
  }
}

/** Look an event up inside the cached league boards (cheap fallback). */
export async function findEventInFeeds(eventId) {
  for (const league of PRIMARY_LEAGUES) {
    try {
      const [next, past] = await Promise.all([
        getLeagueEvents(league.id, 'next'),
        getLeagueEvents(league.id, 'past'),
      ])
      const hit = [...next, ...past].find((e) => e.id === String(eventId))
      if (hit) return hit
    } catch {
      /* try the next league */
    }
  }
  return null
}

/** One board per tracked league for a sport, plus its standings. */
export async function getSportBoards(slug) {
  const sport = SPORTS[slug]
  if (!sport) return null

  const boards = await Promise.all(
    sport.leagues.slice(0, 3).map(async (league) => {
      try {
        const board = await getLeagueBoard(league.id)
        return board
      } catch {
        return { league: { ...league, sport: slug }, upcoming: [], results: [], failed: true }
      }
    }),
  )

  const tableLeagues = sport.leagues.filter((l) => l.table).slice(0, 2)
  const tables = (
    await Promise.all(
      tableLeagues.map(async (league) => {
        try {
          const data = await getSeasonTable(league.id)
          return { league, ...data }
        } catch {
          return null
        }
      }),
    )
  ).filter(Boolean)

  const withData = boards.filter((b) => b.upcoming.length || b.results.length)

  return {
    sport,
    boards: withData.length ? withData : boards.slice(0, 2),
    tables: tables.filter((t) => t.rows.length > 0),
    featured: pickFeatured([], boards.flatMap((b) => b.upcoming), boards.flatMap((b) => b.results)),
    updatedAt: new Date().toISOString(),
    failed: withData.length === 0,
  }
}

/** The home page: today across every tracked league, from one request per league. */
export async function getTodayBoard() {
  const boards = (
    await Promise.all(
      PRIMARY_LEAGUES.map(async (league) => {
        try {
          return await getLeagueBoard(league.id)
        } catch {
          return null
        }
      }),
    )
  ).filter((b) => b && (b.upcoming.length || b.results.length))

  const all = dedupeEvents(boards.flatMap((b) => [...b.upcoming, ...b.results]))
  const { live, rest } = splitLiveEvents(all)
  const today = todayISO()
  const now = Date.now()

  const todayEvents = rest.filter((e) => e.date === today)
  const shown = new Set(todayEvents.map((e) => e.id))
  const upcoming = rest.filter((e) => !shown.has(e.id) && new Date(e.kickoff).getTime() > now)
  const results = rest.filter((e) => !shown.has(e.id) && new Date(e.kickoff).getTime() <= now)

  return {
    boards,
    live,
    todayEvents,
    upcoming,
    results,
    updatedAt: new Date().toISOString(),
    failed: boards.length === 0,
  }
}

/**
 * A day of matches grouped by competition, which is the unit the scores feed
 * renders. `day` is an ISO date (UTC). Away from today the sample has to come
 * from the per-league fixture/result feeds, because the free tier's `eventsday`
 * endpoint only answers for the current date.
 */
/**
 * The API returns "English Premier League" and "NBA"; the feed reads better with
 * the conventional competition names people search for.
 */
const LEAGUE_NAMES = {
  'English Premier League': 'Premier League',
  'Spanish La Liga': 'La Liga',
  'Italian Serie A': 'Serie A',
  'German Bundesliga': 'Bundesliga',
  'French Ligue 1': 'Ligue 1',
  'UEFA Champions League': 'Champions League',
  'ATP World Tour': 'ATP Tour',
  'WTA Tour': 'WTA Tour',
  'American Major League Baseball': 'MLB',
  'National Hockey League': 'NHL',
  'National Basketball Association': 'NBA',
  'Indian Premier League': 'IPL',
}

function fullLeagueName(name) {
  if (!name) return 'Other competitions'
  return LEAGUE_NAMES[name] ?? name
}

/** Group events into per-competition blocks, the unit the scores feed renders. */
export function groupByCompetition(events) {
  const byLeague = new Map()
  for (const event of events) {
    const key = event.leagueId || event.league || 'other'
    if (!byLeague.has(key)) {
      byLeague.set(key, {
        key,
        league: fullLeagueName(event.league),
        country: '',
        badge: event.leagueBadge || null,
        events: [],
      })
    }
    byLeague.get(key).events.push(event)
  }

  for (const group of byLeague.values()) {
    const known = getLeague(group.key)
    if (known?.country) group.country = known.country
    group.events.sort((a, b) => new Date(a.kickoff) - new Date(b.kickoff))
  }

  return [...byLeague.values()].sort((a, b) => b.events.length - a.events.length)
}

/**
 * A day of matches grouped by competition, which is the unit the scores feed
 * renders. `day` is an ISO date (UTC). Away from today the sample has to come
 * from the per-league fixture/result feeds, because the free tier's `eventsday`
 * endpoint only answers for the current date.
 */
export async function getDayBoard(day) {
  const today = todayISO()
  const boards = (
    await Promise.all(
      PRIMARY_LEAGUES.map(async (league) => {
        try {
          return await getLeagueBoard(league.id)
        } catch {
          return null
        }
      }),
    )
  ).filter(Boolean)

  const all = dedupeEvents(boards.flatMap((b) => [...b.upcoming, ...b.results]))
  const { live, rest } = splitLiveEvents(all)

  // `eventsday` is authoritative for today and gives a much wider sample.
  let dayEvents = []
  if (day === today) {
    const extra = await getDayEvents(today).catch(() => [])
    dayEvents = dedupeEvents([...rest.filter((e) => e.date === today), ...extra])
  } else {
    dayEvents = rest.filter((e) => e.date === day)
  }

  const shown = new Set(dayEvents.map((e) => e.id))
  const upcoming = rest
    .filter((e) => !shown.has(e.id) && new Date(e.kickoff).getTime() > Date.now())
    .sort((a, b) => new Date(a.kickoff) - new Date(b.kickoff))
  const recent = rest
    .filter((e) => !shown.has(e.id) && new Date(e.kickoff).getTime() <= Date.now())
    .sort((a, b) => new Date(b.kickoff) - new Date(a.kickoff))

  return {
    day,
    live: live.filter((e) => e.date === day),
    competitions: groupByCompetition(dayEvents),
    upcoming: groupByCompetition(upcoming),
    upcomingCount: upcoming.length,
    recent: groupByCompetition(recent),
    recentCount: recent.length,
    total: dayEvents.length,
    updatedAt: new Date().toISOString(),
  }
}

function dedupeEvents(events) {
  const map = new Map()
  for (const event of events) if (event?.id) map.set(event.id, event)
  return [...map.values()]
}

function splitLiveEvents(events) {
  const live = []
  const rest = []
  for (const event of events) {
    if (isLive(event)) live.push(event)
    else rest.push(event)
  }
  return { live, rest }
}

/**
 * Match highlights for a day.
 *
 * TheSportsDB publishes a per-day list of events that have a video attached —
 * `eventshighlights.php?d=YYYY-MM-DD` — which is the only highlight source
 * either provider offers as a list. The free tier returns a handful of events
 * per day across all sports (often none for the big football leagues and
 * usually some every few days), so the page must say plainly when the day has
 * nothing rather than look broken.
 *
 * Rows are normalised to the same `{ id, league, sport, home, away, video,
 * thumb, date }` shape the rest of the app uses, so a row can link straight to
 * `/match/<idEvent>`.
 */
export async function getHighlights(day) {
  const clean = /^\d{4}-\d{2}-\d{2}$/.test(String(day || '')) ? day : null
  if (!clean) return { day: '', items: [], error: 'Give the date as YYYY-MM-DD.' }

  let data = await cached(`highlights:${clean}`, TTL.results, () =>
    get('eventshighlights.php', { d: clean }),
  ).catch(() => null)

  /**
   * TheSportsDB's free tier allows 30 requests a minute, shared by everyone using
   * the public key, so a burst can come back HTTP 429. A day that was throttled
   * is no use to the reader but is not broken either, so it is retried once after
   * a short pause before being reported as unreachable. The per-day cache means
   * the whole week costs nothing on a second view.
   */
  if (!data) {
    await new Promise((resolve) => setTimeout(resolve, 700))
    data = await cached(`highlights:${clean}:retry`, TTL.results, () =>
      get('eventshighlights.php', { d: clean }),
    ).catch(() => null)
  }

  if (!data) {
    return {
      day: clean,
      items: [],
      // `throttled` lets the page say "the feed is busy" instead of "broken".
      throttled: true,
      error: 'The highlights feed did not respond.',
    }
  }

  // A day with no videos answers with `{"tvhighlights": null}` (or the field
  // is missing), which is a normal empty day, not a failure.
  const rows = Array.isArray(data.tvhighlights) ? data.tvhighlights : []

  const items = rows
    .map((raw) => {
      if (!raw?.strVideo) return null
      // Not every event is a two-team fixture: wrestling, motorsport and golf
      // come through as a single title with no "vs", and must not be split.
      const [home, away] = String(raw.strEvent || '').split(/\s+vs\s+/i)
      const twoSided = Boolean(home && away)
      return {
        id: raw.idEvent ? String(raw.idEvent) : '',
        event: raw.strEvent || '',
        home: twoSided ? home : '',
        away: twoSided ? away : '',
        league: raw.strLeague || '',
        leagueId: raw.idLeague ? String(raw.idLeague) : '',
        sport: raw.strSport || '',
        season: raw.strSeason || '',
        video: raw.strVideo,
        thumb: raw.strThumb || raw.strPoster || null,
        date: clean,
      }
    })
    .filter((row) => row && row.id)

  return { day: clean, items, error: null }
}

/**
 * The most recent day, on or before `day`, that has highlights.
 *
 * The per-day feed is sparse — a big league match can be followed by days with
 * nothing — so a "Highlights" page that only ever showed today would usually
 * be empty. This walks back a few days and returns the first non-empty list,
 * with the day it came from, so the page can say which day it is showing.
 * Cached per starting day, so the walk happens at most once per TTL.
 */
export async function getRecentHighlights(day, lookBackDays = 6) {
  const start = /^\d{4}-\d{2}-\d{2}$/.test(String(day || '')) ? day : new Date().toISOString().slice(0, 10)

  const first = await getHighlights(start)
  if (first.items.length || first.error) return first

  const tried = []
  for (let i = 1; i <= lookBackDays; i += 1) {
    const d = new Date(`${start}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() - i)
    const back = await getHighlights(d.toISOString().slice(0, 10))
    tried.push(back.day)
    if (back.items.length) return { ...back, askedFor: start, walkedBack: tried }
  }

  return { ...first, askedFor: start, walkedBack: tried }
}

/**
 * Fills in a highlight video for an event that arrived without one.
 *
 * League and team feeds carry `strVideo` inconsistently, but the per-day
 * highlights list always names the events that have a video. Given an event
 * with a date, this returns the event with `video` set when the day's list
 * includes it, and the event unchanged otherwise. The day list is cached, so
 * this costs at most one extra request per day.
 */
export async function withHighlight(event) {
  if (!event || event.video) return event
  const day = event.date || String(event.kickoff || '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return event

  const { items } = await getHighlights(day).catch(() => ({ items: [] }))
  const hit = items.find((item) => String(item.id) === String(event.id))
  if (!hit?.video) return event
  return { ...event, video: hit.video, thumb: event.thumb || hit.thumb }
}

/** The Monday that starts the ISO week containing `iso`, as `YYYY-MM-DD`. */
export function startOfWeek(iso) {
  const d = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  // getUTCDay: 0 is Sunday, so Sunday belongs to the week that began six days ago.
  const back = (d.getUTCDay() + 6) % 7
  d.setUTCDate(d.getUTCDate() - back)
  return d.toISOString().slice(0, 10)
}

/**
 * Highlights for a whole week (Monday to Sunday), grouped by day.
 *
 * The per-day list is one request each, so a week is seven requests. They run in
 * parallel, and each day is cached on its own, so a second view of the same week
 * costs nothing and a partial failure still shows the days that answered.
 */
export async function getWeekHighlights(startIso) {
  const start = startOfWeek(startIso)
  const days = []
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(`${start}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + i)
    days.push(d.toISOString().slice(0, 10))
  }

  // Seven requests at once can lose a cold-start race on a serverless instance
  // (the whole burst comes back empty even though the feed is fine), so a week
  // is read in pairs and a day that failed is retried once before being given
  // up on. The per-day cache means the retry is free when the first call won.
  const results = []
  for (let i = 0; i < days.length; i += 2) {
    const pair = days.slice(i, i + 2)
    results.push(...(await Promise.all(pair.map((day) => getHighlights(day)))))
  }

  const retried = await Promise.all(
    results.map((result) => (result.error ? getHighlights(result.day) : result)),
  )
  retried.forEach((result, i) => {
    results[i] = result
  })

  const groups = results
    .map((result) => ({
      day: result.day,
      // Newest day first: a reader looking at a week wants the latest videos first.
      items: result.items,
      error: result.error,
    }))
    .filter((group) => group.items.length)
    .reverse()

  const failed = results.filter((r) => r.error).length

  return {
    start,
    end: days[6],
    days,
    groups,
    total: groups.reduce((n, g) => n + g.items.length, 0),
    /**
     * A week that answered for some days is shown as it is — a sparse week is
     * normal, and one busy day must not hide the six that worked. Only a week
     * where nothing answered is reported, and it says the feed is busy rather
     * than broken, because that is what a rate limit is.
     */
    error: failed === 7 ? 'The highlights feed is busy right now. Try again in a minute.' : null,
    partial: failed > 0 && failed < 7 ? 7 - failed : 0,
  }
}
