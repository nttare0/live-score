/**
 * League data facade.
 *
 * The page layer talks to this module only. It decides which provider answers:
 *
 *   tables      ESPN -> TheSportsDB      (ESPN's table has GD/F/A/notes/form)
 *   fixtures    ESPN -> TheSportsDB      (ESPN returns a real day's slate)
 *   history     ESPN archive -> present  (past seasons' final standings)
 *
 * A provider that throws, times out or returns an empty payload is simply
 * skipped; the next one is asked. If every provider fails, the caller receives
 * `null` or an empty list and the UI states that plainly. Nothing is ever
 * back-filled with invented numbers.
 */
import { espnStandings, espnDayBoard, firstProviderThatAnswers, ESPN_LEAGUES } from './fixtures'
import { getSeasonTable, getDayEvents, getLeagueTable, getDayBoard } from './sportsdb'

export const PROVIDER_LABELS = { espn: 'ESPN', thesportsdb: 'TheSportsDB' }

/** TheSportsDB ids and ESPN slugs for the competitions we can tabulate. */
export const TABLE_LEAGUES = [
  { id: '4328', espn: 'soccer/eng.1', name: 'Premier League', country: 'England', sport: 'football' },
  { id: '4335', espn: 'soccer/esp.1', name: 'La Liga', country: 'Spain', sport: 'football' },
  { id: '4332', espn: 'soccer/ita.1', name: 'Serie A', country: 'Italy', sport: 'football' },
  { id: '4331', espn: 'soccer/ger.1', name: 'Bundesliga', country: 'Germany', sport: 'football' },
  { id: '4334', espn: 'soccer/fra.1', name: 'Ligue 1', country: 'France', sport: 'football' },
  { id: '4482', espn: 'soccer/uefa.champions', name: 'Champions League', country: 'Europe', sport: 'football' },
  { id: '4387', espn: 'basketball/nba', name: 'NBA', country: 'USA', sport: 'basketball' },
  { id: '4380', espn: 'hockey/nhl', name: 'NHL', country: 'USA', sport: 'hockey' },
  { id: '4424', espn: 'baseball/mlb', name: 'MLB', country: 'USA', sport: 'baseball' },
]

export function tableLeaguesForSport(sport) {
  return sport ? TABLE_LEAGUES.filter((l) => l.sport === sport) : TABLE_LEAGUES
}

export function tableLeagueBySlug(slug) {
  return TABLE_LEAGUES.find((l) => slugify(l.name) === slug) || null
}

/**
 * Team names differ between providers ("Manchester City" vs "Man City",
 * "Brighton and Hove Albion" vs "Brighton & Hove Albion"). Reduce to a
 * comparable key before joining on them.
 */
export function normaliseTeam(name = '') {
  return String(name)
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/\b(hove|albion|fc|afc|cf|sc|the)\b/g, '')
    .replace(/[^a-z0-9]/g, '')
    .replace(/^man(city|utd|united)$/, 'manchester$1')
}

export function slugify(name) {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * One league table, ESPN first, TheSportsDB second.
 * Returns { league, country, season, rows, provider, errors } or null.
 */
export async function loadTable(league, season) {
  const result = await firstProviderThatAnswers([
    async function espn() {
      const data = await espnStandings(league.espn, league)
      return data.rows.length ? data : []
    },
    async function theSportsDb() {
      if (season) {
        const rows = await getLeagueTable(league.id, season)
        return rows.length ? { league: league.name, season, rows, provider: 'thesportsdb' } : []
      }
      const data = await getSeasonTable(league.id)
      return data.rows.length
        ? { league: league.name, season: data.season, rows: data.rows, provider: 'thesportsdb' }
        : []
    },
  ])

  if (!result.value) return null

  // Merge phase: ESPN's table has goals for/against and qualification notes but
  // no recent form; TheSportsDB's has form. Take form from whichever provider
  // did not win the row data, matched on normalised team name. If that provider
  // is down, form stays empty rather than being guessed.
  let rows = result.value.rows
  if (!rows.some((r) => r.form)) {
    try {
      const extra = await getSeasonTable(league.id)
      const byName = new Map(extra.rows.map((r) => [normaliseTeam(r.team), r.form]))
      rows = rows.map((row) => ({
        ...row,
        form: row.form || byName.get(normaliseTeam(row.team)) || '',
      }))
    } catch {
      /* form is optional; the table is still complete without it */
    }
  }

  return {
    league: league.name,
    country: league.country,
    sport: league.sport,
    espnPath: league.espn,
    season: result.value.season || season || '',
    // Team links need the sport path to resolve an ESPN team id.
    rows: rows.map((r) => ({ ...r, espnPath: league.espn })),
    groups: (result.value.groups || []).map((g) => ({
      ...g,
      rows: g.rows.map((r) => ({ ...r, espnPath: league.espn })),
    })),
    // Football and hockey rank on points; basketball and baseball on the record.
    rankedOnPoints: league.sport === 'football' || league.sport === 'hockey',
    provider: result.value.provider || result.provider,
    extraProvider: rows.some((r) => r.form) ? 'thesportsdb' : null,
    errors: result.errors,
  }
}

/**
 * Final standings for the last `count` completed seasons. ESPN serves past
 * seasons from a `season=YYYY` query; when it cannot, the entry reports null
 * rather than repeating the current table as if it were history.
 */
export async function loadHistory(league, count = 5) {
  const stats = await espnSeasonYears(league.espn).catch(() => [])
  const current = new Date().getUTCFullYear()
  const years = (stats.length ? stats : rangeYears(current - count, current - 1))
    .slice(0, count)
    .reverse()

  const rankedOnPoints = league.sport === 'football' || league.sport === 'hockey'
  const seasons = await Promise.all(
    years.map(async (year) => {
      try {
        const data = await espnHistoryStandings(league.espn, year, rankedOnPoints)
        return data.rows.length
          ? {
              year,
              season: data.season || String(year),
              rows: data.rows,
              rankedOnPoints,
              provider: 'espn',
            }
          : null
      } catch {
        return null
      }
    }),
  )

  return seasons.filter(Boolean)
}

function rangeYears(from, to) {
  const out = []
  for (let y = to; y >= from; y--) out.push(y)
  return out
}

async function espnSeasonYears(sportPath) {
  // The scoreboard endpoint advertises the seasons a league has.
  const res = await fetch(
    `https://site.api.espn.com/apis/site/v2/sports/${sportPath}/scoreboard?limit=1`,
    { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8000) },
  )
  if (!res.ok) return []
  const data = await res.json()
  return (data.leagues?.[0]?.season?.years || []).map((y) => y.year).filter(Boolean)
}

async function espnHistoryStandings(sportPath, year, rankedOnPoints) {
  const res = await fetch(
    `https://site.api.espn.com/apis/v2/sports/${sportPath}/standings?season=${year}`,
    { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8000) },
  )
  if (!res.ok) throw new Error(`ESPN ${res.status}`)
  const data = await res.json()
  const group = (data.children || [])[0] || data
  const entries = group?.standings?.entries || []
  const stat = (e, n) => (e.stats || []).find((s) => s.name === n)?.value ?? null
  const rows = entries.map((entry) => ({
    rank: stat(entry, 'rank') ?? 0,
    team: entry.team?.displayName || '',
    teamId: String(entry.team?.id || ''),
    badge: entry.team?.logos?.[0]?.href || null,
    played: stat(entry, 'gamesPlayed') ?? 0,
    won: stat(entry, 'wins') ?? 0,
    drawn: stat(entry, 'ties') ?? 0,
    lost: stat(entry, 'losses') ?? 0,
    goalsFor: stat(entry, 'pointsFor'),
    goalsAgainst: stat(entry, 'pointsAgainst'),
    goalDiff: stat(entry, 'pointDifferential') ?? 0,
    // `points` only exists for football and hockey. For basketball and
    // baseball the record is the ranking basis, so leave points null rather
    // than substituting an unrelated stat.
    points: stat(entry, 'points'),
    form: '',
    note: entry.note?.description || '',
    provider: 'espn',
  }))

  // Same basis as the live table: football and hockey rank on points, the
  // others on the record.
  if (rankedOnPoints) rows.sort((a, b) => (b.points ?? 0) - (a.points ?? 0) || b.won - a.won)
  else rows.sort((a, b) => b.won - a.won || a.lost - b.lost)
  rows.forEach((row, i) => {
    row.rank = i + 1
  })

  return { season: String(year), rows }
}

/* ------------------------------------------------------------------ */
/* Fixtures                                                            */
/* ------------------------------------------------------------------ */

/**
 * A day of matches for one sport (or all sports), grouped by competition.
 * ESPN answers with the full slate; TheSportsDB's `eventsday` is the fallback.
 */
export async function loadDayFeed({ sport = null, day }) {
  const result = await firstProviderThatAnswers([
    async function espn() {
      if (sport) return espnDayBoard(sport, day)
      const sports = [...new Set(Object.values(ESPN_LEAGUES).map((m) => m.sport))]
      const groups = await Promise.allSettled(sports.map((s) => espnDayBoard(s, day)))
      return groups.flatMap((g) => (g.status === 'fulfilled' ? g.value : []))
    },
    async function theSportsDb() {
      // Each upstream is optional: a failure here must not abandon the chain.
      const events = await getDayEvents(day).catch(() => [])
      const onDay = events.filter((e) => e.date === day)
      if (onDay.length) return onDay
      // `eventsday` only answers for the current date; fall back to the
      // per-league boards, which are backed by the committed real snapshot.
      const board = await getDayBoard(day)
      return [...(board.competitions || []).flatMap((c) => c.events), ...(board.live || [])]
    },
  ])

  const events = result.value || []
  return {
    events,
    provider: result.provider,
    providerLabel: PROVIDER_LABELS[result.provider] || '',
    errors: result.errors,
  }
}

/** Group a flat event list into competition blocks, like the feed renders. */
export function groupByCompetition(events) {
  const groups = new Map()
  for (const event of events) {
    const key = event.leagueId || event.league || 'other'
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        league: event.league || 'Other competitions',
        country: '',
        sport: event.sport || '',
        badge: event.leagueBadge || null,
        events: [],
      })
    }
    groups.get(key).events.push(event)
  }
  for (const group of groups.values()) {
    group.events.sort((a, b) => new Date(a.kickoff) - new Date(b.kickoff))
  }
  return [...groups.values()].sort((a, b) => b.events.length - a.events.length)
}
