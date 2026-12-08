/**
 * Multi-provider fixture source.
 *
 * Two independent public sports APIs are used, because neither one is reliable
 * enough alone:
 *
 *   1. ESPN's public site API (site.api.espn.com) — no key, no documented rate
 *      limit, many fixtures per day, full league tables with form and notes.
 *   2. TheSportsDB — keyed free tier, ~1 event per league query, but broad
 *      coverage and a committed snapshot of real responses.
 *
 * Every read goes through `firstProviderThatAnswers`: providers are tried in
 * order and the first non-empty, well-formed result wins. If both fail the
 * caller gets `null` and the UI says so — nothing is invented to fill the gap.
 *
 * Both providers are normalised into the same shape as `sportsdb.js`:
 *   { id, league, leagueId, sport, home:{name,badge,score}, away:{...},
 *     kickoff, date, status, venue, video, provider }
 */

const UA = 'live-score/1.0 (+https://github.com/nttare0/live-score)'

async function json(url, timeout = 8000) {
  const res = await fetch(url, {
    headers: { accept: 'application/json', 'user-agent': UA },
    signal: AbortSignal.timeout(timeout),
  })
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`)
  return res.json()
}

/**
 * Run providers in order until one returns something usable.
 * `isEmpty` defaults to "no items in the returned array".
 */
export async function firstProviderThatAnswers(providers) {
  const errors = []
  for (const provider of providers) {
    try {
      const value = await provider()
      if (value && (!Array.isArray(value) || value.length > 0)) {
        return { value, provider: provider.name || 'unknown', errors }
      }
    } catch (cause) {
      errors.push(`${provider.name || 'provider'}: ${String(cause.message || cause)}`)
    }
  }
  return { value: null, provider: null, errors }
}

/* ------------------------------------------------------------------ */
/* ESPN                                                                */
/* ------------------------------------------------------------------ */

/**
 * ESPN league slugs, keyed by the TheSportsDB league id the rest of the app
 * already uses. A slug maps one competition to one provider path.
 */
export const ESPN_LEAGUES = {
  // football
  4328: { path: 'soccer/eng.1', name: 'Premier League', short: 'EPL', country: 'England', sport: 'football' },
  4335: { path: 'soccer/esp.1', name: 'La Liga', short: 'LAL', country: 'Spain', sport: 'football' },
  4332: { path: 'soccer/ita.1', name: 'Serie A', short: 'SAR', country: 'Italy', sport: 'football' },
  4331: { path: 'soccer/ger.1', name: 'Bundesliga', short: 'BUN', country: 'Germany', sport: 'football' },
  4334: { path: 'soccer/fra.1', name: 'Ligue 1', short: 'LI1', country: 'France', sport: 'football' },
  4482: { path: 'soccer/uefa.champions', name: 'Champions League', short: 'UCL', country: 'Europe', sport: 'football' },
  // other sports
  4387: { path: 'basketball/nba', name: 'NBA', short: 'NBA', country: 'USA', sport: 'basketball' },
  4380: { path: 'hockey/nhl', name: 'NHL', short: 'NHL', country: 'USA', sport: 'hockey' },
  4424: { path: 'baseball/mlb', name: 'MLB', short: 'MLB', country: 'USA', sport: 'baseball' },
  4464: { path: 'tennis/atp', name: 'ATP Tour', short: 'ATP', country: 'Worldwide', sport: 'tennis' },
  4517: { path: 'tennis/wta', name: 'WTA Tour', short: 'WTA', country: 'Worldwide', sport: 'tennis' },
}

export const espnLeaguesForSport = (sport) =>
  Object.entries(ESPN_LEAGUES)
    .filter(([, meta]) => meta.sport === sport)
    .map(([id, meta]) => ({ id, ...meta }))

/** ESPN dates are `YYYYMMDD`. */
const compactDate = (iso) => iso.replaceAll('-', '')

function espnStatus(competition) {
  const type = competition?.status?.type || {}
  if (type.completed) return 'FT'
  if (type.state === 'in') return 'LIVE'
  return 'SCHEDULED'
}

function espnEvent(raw, meta) {
  const competition = raw.competitions?.[0]
  const competitors = competition?.competitors || []
  const home = competitors.find((c) => c.homeAway === 'home') || competitors[0]
  const away = competitors.find((c) => c.homeAway === 'away') || competitors[1]
  if (!home?.team?.displayName || !away?.team?.displayName) return null

  const state = espnStatus(competition)
  /**
   * Only a completed or in-progress match has a score. ESPN sends "0" for
   * fixtures that have not kicked off, and rendering that as 0–0 on a scheduled
   * match would state a result that does not exist.
   */
  const scoreOf = (side) => {
    if (state === 'SCHEDULED') return null
    const raw = side?.score
    if (raw === undefined || raw === null || raw === '') return null
    const n = Number(raw)
    return Number.isFinite(n) ? n : null
  }
  const links = competition?.links || []
  const video = links.find((l) => /highlight/i.test(l.text || l.href || ''))?.href || ''

  return {
    id: `espn-${raw.id}`,
    provider: 'espn',
    league: meta.name,
    leagueId: meta.id,
    sport: meta.sport,
    season: raw.season?.slug || '',
    round: null,
    home: {
      id: String(home.team.id || ''),
      name: home.team.displayName,
      short: home.team.abbreviation || home.team.displayName,
      badge: home.team.logo || null,
      score: scoreOf(home),
    },
    away: {
      id: String(away.team.id || ''),
      name: away.team.displayName,
      short: away.team.abbreviation || away.team.displayName,
      badge: away.team.logo || null,
      score: scoreOf(away),
    },
    kickoff: raw.date || competition?.date || '',
    date: (raw.date || '').slice(0, 10),
    time: (raw.date || '').slice(11, 19),
    status: state === 'LIVE' ? 'live' : state === 'FT' ? 'finished' : 'scheduled',
    venue: competition?.venue?.fullName || '',
    city: competition?.venue?.address?.city || '',
    country: '',
    video,
    thumb: null,
    postponed: competition?.status?.type?.name === 'STATUS_POSTPONED',
  }
}

/** One league, one day. */
export async function espnScoreboard(slugPath, meta, day) {
  const url = `https://site.api.espn.com/apis/site/v2/sports/${slugPath}/scoreboard?dates=${compactDate(day)}`
  const data = await json(url)
  return (data.events || []).map((e) => espnEvent(e, meta)).filter(Boolean)
}

/**
 * Fixtures for a whole sport on a day: every mapped competition, in parallel.
 * A single failing league is skipped, never fatal.
 */
export async function espnDayBoard(sportSlug, day) {
  const leagues = espnLeaguesForSport(sportSlug)
  if (!leagues.length) return []

  const results = await Promise.allSettled(
    leagues.map((meta) => espnScoreboard(meta.path, meta, day)),
  )
  const events = []
  for (const result of results) {
    if (result.status === 'fulfilled') events.push(...result.value)
  }
  return events
}

/** ESPN league table, including form, notes and goals for/against. */
export async function espnStandings(sportPath, meta) {
  const url = `https://site.api.espn.com/apis/v2/sports/${sportPath}/standings`
  const data = await json(url)

  const group = (data.children || [])[0] || data
  const entries = group?.standings?.entries || []

  const stat = (entry, name) => {
    const hit = (entry.stats || []).find((s) => s.name === name)
    return hit ? hit.value : null
  }
  const display = (entry, name) => {
    const hit = (entry.stats || []).find((s) => s.name === name)
    return hit ? hit.displayValue : null
  }

  const rows = entries.map((entry) => {
    const wins = stat(entry, 'wins') ?? 0
    const draws = stat(entry, 'ties') ?? 0
    const losses = stat(entry, 'losses') ?? 0
    return {
      rank: stat(entry, 'rank') ?? 0,
      team: entry.team?.displayName || entry.team?.name || '',
      teamId: String(entry.team?.id || ''),
      badge: entry.team?.logos?.[0]?.href || null,
      played: stat(entry, 'gamesPlayed') ?? wins + draws + losses,
      won: wins,
      drawn: draws,
      lost: losses,
      goalsFor: stat(entry, 'pointsFor'),
      goalsAgainst: stat(entry, 'pointsAgainst'),
      goalDiff: stat(entry, 'pointDifferential') ?? 0,
      points: stat(entry, 'points') ?? 0,
      ppg: stat(entry, 'ppg'),
      // ESPN ships form as a separate "recent" feed; TheSportsDB supplies it in
      // the table row, so this stays empty here rather than being guessed.
      form: '',
      note: entry.note?.description || '',
      noteColor: entry.note?.color || '',
      provider: 'espn',
    }
  })

  return {
    league: meta?.name || data.name || '',
    season: group?.abbreviation || group?.name || '',
    rows: rows.sort((a, b) => a.rank - b.rank),
    provider: 'espn',
  }
}
