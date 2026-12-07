/**
 * Demo dataset.
 *
 * TheSportsDB is not reachable from every sandbox/CI environment, so the app can
 * run against a fixed snapshot instead: start the dev server with
 * `SPORTSDB_MOCK=1 npm run dev`. Payload shape matches the live API exactly, so
 * switching back to the real feed needs no other change.
 * The UI labels itself as demo data whenever this is active.
 */
const TODAY = new Date()
const iso = (d) => d.toISOString().slice(0, 10)
const stamp = (minutesFromNow) =>
  new Date(Date.now() + minutesFromNow * 60000).toISOString().slice(0, 19)

const team = (name, badge) => ({ name, badge })

const T = {
  arsenal: ['Arsenal', 'badge/uyhbfe1612467038.png'],
  chelsea: ['Chelsea', 'badge/yvwvtu1448813215.png'],
  city: ['Manchester City', 'badge/vwpvry1467462651.png'],
  liverpool: ['Liverpool', 'badge/kfaher1737969724.png'],
  spurs: ['Tottenham Hotspur', 'badge/dfyfhl1604094109.png'],
  newcastle: ['Newcastle United', 'badge/lhwuiz1621593302.png'],
  madrid: ['Real Madrid', 'badge/tyjwxx1467462652.png'],
  barca: ['FC Barcelona', 'badge/kfaher1737969725.png'],
  milan: ['AC Milan', 'badge/vwpvry1467462653.png'],
  inter: ['Inter Milan', 'badge/kfaher1737969726.png'],
  bayern: ['Bayern Munich', 'badge/lhwuiz1621593303.png'],
  dortmund: ['Borussia Dortmund', 'badge/uyhbfe1612467039.png'],
}

const badgeUrl = ([, path]) => `https://r2.thesportsdb.com/images/media/team/${path}`

function event({
  id,
  league,
  leagueId,
  sport = 'Soccer',
  home,
  away,
  homeScore = null,
  awayScore = null,
  minutesFromNow = 0,
  status = 'NS',
  round = '14',
  venue = '',
  country = 'England',
}) {
  return {
    idEvent: String(id),
    strEvent: `${home[0]} vs ${away[0]}`,
    strSport: sport,
    idLeague: String(leagueId),
    strLeague: league,
    strSeason: '2026-2027',
    strHomeTeam: home[0],
    strAwayTeam: away[0],
    intHomeScore: homeScore === null ? null : String(homeScore),
    intAwayScore: awayScore === null ? null : String(awayScore),
    intRound: round,
    strTimestamp: stamp(minutesFromNow),
    dateEvent: iso(new Date(Date.now() + minutesFromNow * 60000)),
    strTime: stamp(minutesFromNow).slice(11),
    strHomeTeamBadge: badgeUrl(home),
    strAwayTeamBadge: badgeUrl(away),
    strStatus: status,
    strVenue: venue,
    strCountry: country,
    strPostponed: 'no',
    strVideo: '',
    strThumb: null,
  }
}

export const MOCK_EVENTS = [
  event({
    id: 910001,
    league: 'English Premier League',
    leagueId: 4328,
    home: T.arsenal,
    away: T.chelsea,
    homeScore: 2,
    awayScore: 1,
    minutesFromNow: -67,
    status: 'LIVE',
    venue: 'Emirates Stadium',
  }),
  event({
    id: 910002,
    league: 'Spanish La Liga',
    leagueId: 4335,
    sport: 'Soccer',
    home: T.madrid,
    away: T.barca,
    homeScore: 1,
    awayScore: 1,
    minutesFromNow: -34,
    status: 'LIVE',
    venue: 'Santiago Bernabéu',
    country: 'Spain',
  }),
  event({
    id: 910003,
    league: 'Italian Serie A',
    leagueId: 4332,
    home: T.inter,
    away: T.milan,
    homeScore: 1,
    awayScore: 0,
    minutesFromNow: -112,
    status: 'LIVE',
    venue: 'San Siro',
    country: 'Italy',
  }),
  event({
    id: 910004,
    league: 'English Premier League',
    leagueId: 4328,
    home: T.spurs,
    away: T.newcastle,
    minutesFromNow: 95,
    venue: 'Tottenham Hotspur Stadium',
  }),
  event({
    id: 910005,
    league: 'German Bundesliga',
    leagueId: 4331,
    home: T.bayern,
    away: T.dortmund,
    minutesFromNow: 190,
    venue: 'Allianz Arena',
    country: 'Germany',
  }),
  event({
    id: 910006,
    league: 'English Premier League',
    leagueId: 4328,
    home: T.city,
    away: T.liverpool,
    homeScore: 3,
    awayScore: 2,
    minutesFromNow: -320,
    status: 'FT',
    venue: 'Etihad Stadium',
  }),
  event({
    id: 910101,
    league: 'NBA',
    leagueId: 4387,
    sport: 'Basketball',
    home: ['Boston Celtics', 'badge/q7aej51769857150.png'],
    away: ['Denver Nuggets', 'badge/6dhk9z1775665150.png'],
    homeScore: 104,
    awayScore: 98,
    minutesFromNow: -58,
    status: 'LIVE',
    round: 'Regular',
    venue: 'TD Garden',
    country: 'USA',
  }),
  event({
    id: 910102,
    league: 'NBA',
    leagueId: 4387,
    sport: 'Basketball',
    home: ['Golden State Warriors', 'badge/gasy9d1737743125.png'],
    away: ['LA Lakers', 'badge/9ktk1u1775665215.png'],
    minutesFromNow: 240,
    round: 'Regular',
    venue: 'Chase Center',
    country: 'USA',
  }),
  event({
    id: 910201,
    league: 'ATP World Tour',
    leagueId: 4464,
    sport: 'Tennis',
    home: ['Carlos Alcaraz', 'badge/gaiti11741709844.png'],
    away: ['Jannik Sinner', 'badge/kvmd941551037675.png'],
    homeScore: 1,
    awayScore: 1,
    minutesFromNow: -80,
    status: 'LIVE',
    round: 'SF',
    venue: 'Centre Court',
    country: 'United Kingdom',
  }),
  event({
    id: 910301,
    league: 'Indian Premier League',
    leagueId: 4460,
    sport: 'Cricket',
    home: ['Mumbai Indians', 'badge/n40cna1684417361.png'],
    away: ['Chennai Super Kings', 'badge/kvzios1546529999.png'],
    homeScore: 164,
    awayScore: 151,
    minutesFromNow: -140,
    status: 'LIVE',
    round: 'League',
    venue: 'Wankhede Stadium',
    country: 'India',
  }),
  event({
    id: 910401,
    league: 'MLB',
    leagueId: 4424,
    sport: 'Baseball',
    home: ['New York Yankees', 'badge/c5r83j1521893739.png'],
    away: ['Boston Red Sox', 'badge/0z0j131793688031.png'],
    minutesFromNow: 330,
    round: 'Regular',
    venue: 'Yankee Stadium',
    country: 'USA',
  }),
  event({
    id: 910501,
    league: 'NHL',
    leagueId: 4380,
    sport: 'Ice Hockey',
    home: ['Toronto Maple Leafs', 'badge/4cem2k1619616539.png'],
    away: ['Montreal Canadiens', 'badge/frdjqy1536585083.png'],
    homeScore: 2,
    awayScore: 2,
    minutesFromNow: -48,
    status: 'LIVE',
    round: 'Regular',
    venue: 'Scotiabank Arena',
    country: 'Canada',
  }),
]

const tableRow = (rank, name, badge, form, w, d, l, gf, ga) => ({
  idStanding: String(rank),
  intRank: String(rank),
  idTeam: String(133600 + rank),
  strTeam: name,
  strBadge: badgeUrl([name, badge]),
  strForm: form,
  intPlayed: String(w + d + l),
  intWin: String(w),
  intDraw: String(d),
  intLoss: String(l),
  intGoalsFor: String(gf),
  intGoalsAgainst: String(ga),
  intGoalDifference: String(gf - ga),
  intPoints: String(w * 3 + d),
  strDescription: rank <= 4 ? 'Champions League' : rank === 5 ? 'Europa League' : '',
})

export const MOCK_TABLE = {
  4328: [
    tableRow(1, 'Arsenal', 'badge/uyhbfe1612467038.png', 'WWDWW', 11, 2, 1, 32, 11),
    tableRow(2, 'Liverpool', 'badge/kfaher1737969724.png', 'WDLWW', 10, 3, 1, 30, 14),
    tableRow(3, 'Manchester City', 'badge/vwpvry1467462651.png', 'WWWDW', 10, 1, 3, 34, 16),
    tableRow(4, 'Chelsea', 'badge/yvwvtu1448813215.png', 'WDWLW', 8, 4, 2, 27, 17),
    tableRow(5, 'Newcastle United', 'badge/lhwuiz1621593302.png', 'WLWWD', 7, 4, 3, 24, 18),
    tableRow(6, 'Tottenham Hotspur', 'badge/dfyfhl1604094109.png', 'LWWDL', 7, 2, 5, 25, 22),
    tableRow(7, 'Aston Villa', 'badge/lhwuiz1621593301.png', 'WLWLL', 6, 3, 5, 22, 21),
    tableRow(8, 'Brighton', 'badge/uyhbfe1612467001.png', 'DDWLW', 5, 5, 4, 21, 20),
    tableRow(9, 'Manchester United', 'badge/vwpvry1467462601.png', 'LWDLW', 5, 4, 5, 19, 19),
    tableRow(10, 'Brentford', 'badge/kfaher1737969701.png', 'WLLDW', 5, 2, 7, 20, 24),
    tableRow(11, 'Crystal Palace', 'badge/gasy9d1737743101.png', 'DWDLD', 3, 7, 4, 16, 18),
    tableRow(12, 'Everton', 'badge/tyjwxx1467462601.png', 'LDWLL', 4, 3, 7, 14, 21),
  ],
}

export function mockEventsForDay() {
  return MOCK_EVENTS.slice()
}

export function mockNextForLeague(leagueId) {
  return MOCK_EVENTS.filter((e) => String(e.idLeague) === String(leagueId) && e.strStatus === 'NS')
}

export function mockPastForLeague(leagueId) {
  return MOCK_EVENTS.filter((e) => String(e.idLeague) === String(leagueId) && e.strStatus === 'FT')
}
