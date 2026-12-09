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
  /**
   * The scoreboard sends `team.logo`, but the schedule endpoint only sends the
   * `team.logos[]` list, so a team page used to render every fixture without a
   * crest. Prefer the default entry of the list, then the scalar.
   */
  const logoOf = (side) => {
    const logos = side?.team?.logos
    const preferred = Array.isArray(logos)
      ? (logos.find((l) => l?.rel?.includes('default')) || logos[0])
      : null
    return side?.team?.logo || preferred?.href || null
  }
  const video = links.find((l) => /highlight/i.test(l.text || l.href || ''))?.href || ''

  return {
    // A bare event id cannot be re-resolved without knowing which league feed
    // to ask, so the sport path travels in the id. It is flattened to `~`
    // because a slash would split the route segment.
    id: `espn-${meta.path.replaceAll('/', '~')}-${raw.id}`,
    provider: 'espn',
    league: meta.name,
    leagueId: meta.id,
    sport: meta.sport,
    season: raw.season?.slug || '',
    round: null,
    home: {
      id: String(home.team.id || ''),
      path: meta.path,
      name: home.team.displayName,
      short: home.team.abbreviation || home.team.displayName,
      badge: logoOf(home),
      score: scoreOf(home),
    },
    away: {
      id: String(away.team.id || ''),
      path: meta.path,
      name: away.team.displayName,
      short: away.team.abbreviation || away.team.displayName,
      badge: logoOf(away),
      score: scoreOf(away),
    },
    kickoff: raw.date || competition?.date || '',
    date: (raw.date || '').slice(0, 10),
    time: (raw.date || '').slice(11, 19),
    status: state === 'LIVE' ? 'live' : state === 'FT' ? 'finished' : 'scheduled',
    // ESPN sends placeholder text for venues it has not filled in; showing
    // "Venue to be confirmed" as a venue is worse than showing nothing.
    venue: /to be (confirmed|determined)/i.test(competition?.venue?.fullName || '')
      ? ''
      : competition?.venue?.fullName || '',
    city: competition?.venue?.address?.city || '',
    country: '',
    video,
    thumb: null,
    postponed: competition?.status?.type?.name === 'STATUS_POSTPONED',
  }
}

/**
 * One fixture, for the match page. The summary endpoint answers for a single
 * event by id, whatever date it is played on, so this is tried first; the
 * scoreboard is the fallback because it can miss older fixtures.
 */
export async function espnEventById(path, espnId) {
  const summary = await json(
    `https://site.api.espn.com/apis/site/v2/sports/${path}/summary?event=${espnId}`,
  ).catch(() => null)
  const competition = summary?.header?.competitions?.[0]
  const meta = Object.values(ESPN_LEAGUES).find((m) => m.path === path) || { path, name: '' }
  if (competition?.competitors?.length) {
    const event = espnEvent(
      {
        id: competition.id || espnId,
        date: competition.date,
        season: summary?.header?.season,
        competitions: [competition],
      },
      meta,
    )
    if (event) {
      // The summary payload carries what the scoreboard does not: the real
      // venue, the match statistics and, when ESPN has one, a highlight video.
      const venue = summary?.gameInfo?.venue
      if (venue?.fullName && !/to be (confirmed|determined)/i.test(venue.fullName)) {
        event.venue = venue.fullName
        event.city = venue.address?.city || event.city
      }
      event.stats = matchStats(summary?.boxscore)
      const video = findHighlight(summary)
      if (video) event.video = video
      return event
    }
  }
  return null
}

/**
 * Side-by-side match statistics. Both teams publish the same stat list, so this
 * returns only the stats both sides supplied, in the order they appear. Nothing
 * is computed or filled in: a stat that one side is missing is dropped.
 */
function matchStats(boxscore) {
  const [home, away] = boxscore?.teams || []
  if (!home?.statistics || !away?.statistics) return []
  const awayByName = new Map(away.statistics.map((s) => [s.name, s]))
  const rows = []
  for (const stat of home.statistics) {
    const other = awayByName.get(stat.name)
    if (!other) continue
    if (stat.displayValue === undefined || other.displayValue === undefined) continue
    // Percentages arrive as fractions with a displayValue that drops the %.
    if (stat.name === 'passPct' || stat.name === 'crossPct' || stat.name === 'longballPct') continue
    // possessionPct's displayValue drops the percent sign; SHOTS arrives in
    // caps. Normalise both so the stat list reads evenly.
    const pct = stat.name === 'possessionPct'
    const label = stat.label || stat.name
    const tidy = (v) => (pct ? `${v}%` : v)
    rows.push({
      label: label === label.toUpperCase() ? label[0] + label.slice(1).toLowerCase() : label,
      home: tidy(stat.displayValue),
      away: tidy(other.displayValue),
    })
    if (rows.length >= 8) break
  }
  return rows
}

/**
 * Highlights arrive as a list of articles, some of which are videos. Only an
 * entry that yields a usable YouTube id is returned, because the player needs
 * one; anything else would render an empty frame.
 */
function findHighlight(summary) {
  const candidates = [
    ...(summary?.videos || []),
    ...(summary?.articles || []),
    ...(summary?.header?.competitions?.[0]?.links || []),
  ]
  for (const item of candidates) {
    const links = [item?.links?.web?.href, item?.links?.mobile?.href, item?.href, item?.link]
      .filter(Boolean)
      .join(' ')
    const match =
      links.match(/[?&]v=([\w-]{6,})/) ||
      links.match(/youtu\.be\/([\w-]{6,})/) ||
      links.match(/embed\/([\w-]{6,})/)
    if (match) return `https://www.youtube.com/watch?v=${match[1]}`
  }
  return ''
}

/** Scoreboard lookup for a fixture, used when the summary endpoint is empty. */
export async function espnEventOnDay(path, espnId, day) {
  const dates = [day, ...offsetDays(day, -1, 1)].filter(Boolean)
  for (const date of dates) {
    const url = `https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard?dates=${compactDate(date)}`
    const data = await json(url).catch(() => null)
    const raw = (data?.events || []).find((e) => String(e.id) === String(espnId))
    if (raw) {
      const meta = Object.values(ESPN_LEAGUES).find((m) => m.path === path) || { path, name: '' }
      return espnEvent(raw, meta)
    }
  }
  return null
}

/** The given day plus a small window either side, as `YYYY-MM-DD`. */
function offsetDays(day, before, after) {
  const out = []
  const base = new Date(`${day}T00:00:00Z`)
  if (Number.isNaN(base.getTime())) return out
  for (let i = -before; i <= after; i++) {
    const d = new Date(base)
    d.setUTCDate(d.getUTCDate() + i)
    out.push(d.toISOString().slice(0, 10))
  }
  return out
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

/**
 * Sort order differs by sport: football and hockey by points, basketball and
 * baseball by win percentage. Sorting by points alone would put an 0-0 team
 * above a 20-5 one.
 */
function sortRows(rows, sport) {
  const pct = (r) => (r.won + r.drawn + r.lost ? r.won / (r.won + r.drawn + r.lost) : 0)
  const byPoints = (a, b) =>
    (b.points ?? 0) - (a.points ?? 0) ||
    (b.goalDiff ?? 0) - (a.goalDiff ?? 0) ||
    b.won - a.won
  const byPct = (a, b) => pct(b) - pct(a) || b.won - a.won
  return [...rows].sort(sport === 'basketball' || sport === 'baseball' ? byPct : byPoints)
}

/** ESPN league table, including form, notes and goals for/against. */
export async function espnStandings(sportPath, meta) {
  const url = `https://site.api.espn.com/apis/v2/sports/${sportPath}/standings`
  const data = await json(url)

  /**
   * Football leagues are one flat table; NBA, NHL and MLB publish several
   * (conferences, divisions). Flatten them and keep the group name so the UI
   * can label a row, then derive a rank per group when the feed omits one.
   */
  const groups = (data.children || []).length ? data.children : [data]
  const entries = []
  for (const group of groups) {
    for (const entry of group?.standings?.entries || []) {
      entries.push({ entry, group: group.abbreviation || group.name || '' })
    }
  }

  const stat = (entry, name) => {
    const hit = (entry.stats || []).find((s) => s.name === name)
    return hit ? hit.value : null
  }
  const flagged = entries.map((item) => {
    const entry = item.entry
    const wins = stat(entry, 'wins') ?? 0
    const draws = stat(entry, 'ties') ?? 0
    const losses = stat(entry, 'losses') ?? 0
    return {
      // Ownership of truth: ESPN's own rank orders the table when every row
      // has one. It is kept separately so a blank can be filled in later.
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
      // Football and hockey rank on points; basketball and baseball do not
      // publish them, so this stays null and the UI shows the record instead.
      points: stat(entry, 'points'),
      ppg: stat(entry, 'ppg'),
      // ESPN ships form as a separate "recent" feed; TheSportsDB supplies it in
      // the table row, so this stays empty here rather than being guessed.
      form: '',
      note: entry.note?.description || '',
      noteColor: entry.note?.color || '',
      group: item.group,
      provider: 'espn',
    }
  })

  // ESPN's published rank wins when it is present for every row; otherwise fall
  // back to the sport's own ordering. Sorting on points alone would misplace
  // tied teams and disagree with the provider's own table.
  const providerOrdered = flagged.every((r) => r.rank > 0)
  const sorted = providerOrdered
    ? [...flagged].sort((a, b) => a.rank - b.rank)
    : sortRows(flagged, meta?.sport)

  // Fill in missing ranks per group, preserving provider order where present.
  const byGroup = new Map()
  for (const row of sorted) {
    if (!byGroup.has(row.group)) byGroup.set(row.group, [])
    byGroup.get(row.group).push(row)
  }
  for (const groupRows of byGroup.values()) {
    groupRows.forEach((row, i) => {
      if (!row.rank) row.rank = i + 1
    })
  }

  const groups2 = [...byGroup.entries()].map(([name, rows]) => ({ name, rows }))

  return {
    league: meta?.name || data.name || '',
    // For a single-group feed the child label is the season ("2026-27").
    // Multi-group feeds label children by conference, which is not a season.
    season: /\d{4}/.test(groups[0]?.abbreviation || '') ? groups[0].abbreviation : '',
    rows: sorted,
    groups: groups2.length > 1 ? groups2 : [],
    provider: 'espn',
  }
}

/**
 * ESPN team profile, normalised to the shape the team page renders. The
 * secondary provider returns a similar object; this keeps the page from caring
 * which one answered.
 */
export async function espnTeam(path, teamId) {
  const url = `https://site.api.espn.com/apis/site/v2/sports/${path}/teams/${teamId}`
  const data = await json(url)
  const team = data?.team
  if (!team) return null
  const meta = Object.values(ESPN_LEAGUES).find((m) => m.path === path)

  return {
    id: String(team.id || teamId),
    provider: 'espn',
    name: team.displayName || team.name || '',
    short: team.abbreviation || team.shortDisplayName || '',
    league: meta?.name || data?.team?.league?.name || '',
    badge: team.logos?.[0]?.href || null,
    stadium: team.venue?.fullName || '',
    city: team.venue?.address?.city || '',
    capacity: team.venue?.capacity ? String(team.venue.capacity) : '',
    formed: team.founded ? String(team.founded) : '',
    colors: [team.color ? `#${team.color}` : '', team.alternateColor ? `#${team.alternateColor}` : '']
      .filter(Boolean),
    description: '',
    record: team.standingSummary || '',
  }
}

/** ESPN team fixtures and results, newest season first handled by the page. */
export async function espnTeamSchedule(path, teamId) {
  const url = `https://site.api.espn.com/apis/site/v2/sports/${path}/teams/${teamId}/schedule`
  const data = await json(url)
  const meta = Object.values(ESPN_LEAGUES).find((m) => m.path === path) || { path, name: '' }
  return (data?.events || []).map((e) => espnEvent(e, meta)).filter(Boolean)
}
