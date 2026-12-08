/**
 * Sport catalogue.
 *
 * League ids come from TheSportsDB (https://www.thesportsdb.com/api.php), one of
 * the community-maintained APIs listed in github.com/public-apis/public-apis.
 * `table` marks leagues the free API exposes standings for.
 * Every league listed here is a real competition with real fixtures — nothing in
 * the app is generated or seeded locally.
 */
export const SPORTS = {
  football: {
    slug: 'football',
    label: 'Football',
    apiSport: 'Soccer',
    blurb: 'Premier League, La Liga, Serie A, Bundesliga & Ligue 1',
    leagues: [
      {
        id: '4328',
        name: 'Premier League',
        short: 'EPL',
        country: 'England',
        table: true,
        primary: true,
      },
      { id: '4335', name: 'La Liga', short: 'LAL', country: 'Spain', table: true },
      { id: '4332', name: 'Serie A', short: 'SAR', country: 'Italy', table: true },
      { id: '4331', name: 'Bundesliga', short: 'BUN', country: 'Germany', table: true },
      { id: '4334', name: 'Ligue 1', short: 'LI1', country: 'France', table: true },
      { id: '4482', name: 'Champions League', short: 'UCL', country: 'Europe', table: false },
    ],
    primaryLeague: '4328',
  },
  basketball: {
    slug: 'basketball',
    label: 'Basketball',
    apiSport: 'Basketball',
    blurb: 'NBA and the EuroLeague',
    leagues: [
      { id: '4387', name: 'NBA', short: 'NBA', country: 'USA', table: false, primary: true },
      { id: '4480', name: 'EuroLeague', short: 'EL', country: 'Europe', table: false },
    ],
    primaryLeague: '4387',
  },
  tennis: {
    slug: 'tennis',
    label: 'Tennis',
    apiSport: 'Tennis',
    blurb: 'ATP and WTA tour events',
    leagues: [
      { id: '4464', name: 'ATP World Tour', short: 'ATP', country: 'Worldwide', table: false, primary: true },
      { id: '4517', name: 'WTA Tour', short: 'WTA', country: 'Worldwide', table: false },
    ],
    primaryLeague: '4464',
  },
  cricket: {
    slug: 'cricket',
    label: 'Cricket',
    apiSport: 'Cricket',
    blurb: 'IPL, T20 leagues and internationals',
    leagues: [
      { id: '4460', name: 'Indian Premier League', short: 'IPL', country: 'India', table: false, primary: true },
      { id: '4547', name: 'Internationals', short: 'INT', country: 'Worldwide', table: false },
    ],
    primaryLeague: '4460',
  },
  baseball: {
    slug: 'baseball',
    label: 'Baseball',
    apiSport: 'Baseball',
    blurb: 'Major League Baseball and winter leagues',
    leagues: [
      { id: '4424', name: 'MLB', short: 'MLB', country: 'USA', table: false, primary: true },
      {
        id: '4887',
        name: 'Mexican Pacific League',
        short: 'LMP',
        country: 'Mexico',
        table: false,
      },
    ],
    primaryLeague: '4424',
  },
  hockey: {
    slug: 'hockey',
    label: 'Hockey',
    apiSport: 'Ice Hockey',
    blurb: 'NHL and the AHL',
    leagues: [
      { id: '4380', name: 'NHL', short: 'NHL', country: 'USA', table: false, primary: true },
      { id: '4359', name: 'AHL', short: 'AHL', country: 'USA', table: false },
    ],
    primaryLeague: '4380',
  },
}

export const SPORT_LIST = Object.values(SPORTS)

export function getSport(slug) {
  return SPORTS[slug] ?? null
}

/** Flattened lookup: league id -> { league, sport }. */
export const LEAGUES = SPORT_LIST.flatMap((sport) =>
  sport.leagues.map((league) => ({ ...league, sport: sport.slug, sportLabel: sport.label })),
)

export function getLeague(id) {
  return LEAGUES.find((l) => l.id === String(id)) ?? null
}

/** The flagship competition for each sport — what the home page loads. */
export const PRIMARY_LEAGUES = LEAGUES.filter((l) => l.primary)

/** Leagues for a sport, in the order they should be shown. */
export function leaguesFor(slug) {
  return SPORTS[slug]?.leagues ?? []
}
