import { error } from '@sveltejs/kit'
import { getEvent, findEventInFeeds, withHighlight } from '#lib/server/sportsdb'
import { espnEventById, espnEventOnDay, espnDayBoard } from '#lib/server/fixtures'

/**
 * ESPN ids carry the sport path inside them, e.g. `espn-soccer/eng.1-401915285`,
 * because a bare event id cannot be resolved without knowing which league feed
 * to ask. Ids built before the path was included (`espn-401915285`) can still be
 * resolved when the fixture is on the board today or around it.
 */
function readEspnId(id) {
  const rest = id.slice('espn-'.length)
  const cut = rest.lastIndexOf('-')
  if (cut > 0 && rest.slice(0, cut).includes('~')) {
    return { path: rest.slice(0, cut).replaceAll('~', '/'), eventId: rest.slice(cut + 1) }
  }
  return { path: null, eventId: rest }
}

const empty = (extra = {}) => ({
  event: null,
  unavailable: true,
  finished: false,
  live: false,
  minutes: null,
  updatedAt: new Date().toISOString(),
  ...extra,
})

function decorate(event) {
  const kickoff = new Date(event.kickoff)
  // Keep the sign: a fixture that has not started yet must not read as 0'
  // elapsed, which would label it "in play".
  const minutes = Number.isNaN(kickoff.getTime())
    ? null
    : Math.floor((Date.now() - kickoff.getTime()) / 60000)
  const finished = ['FT', 'AET', 'PEN', 'FINISHED'].includes(String(event.status).toUpperCase())
  const live = !finished && minutes !== null && minutes >= 0 && minutes < 200

  return {
    event,
    unavailable: false,
    finished,
    live,
    minutes,
    updatedAt: new Date().toISOString(),
    currentYear: new Date().getUTCFullYear(),
  }
}

export async function load({ params, url }) {
  const id = params.id

  if (id.startsWith('espn-')) {
    const { path, eventId } = readEspnId(id)
    if (!/^\d+$/.test(eventId)) error(404, 'That match link is not valid.')

    const day = url.searchParams.get('d') || new Date().toISOString().slice(0, 10)

    // Without the sport path there is nothing to ask, so fall back to the day
    // boards and look for the event across the leagues we carry.
    let event = null
    if (path) {
      event = (await espnEventById(path, eventId).catch(() => null))
        || (await espnEventOnDay(path, eventId, day).catch(() => null))
    }
    if (!event) {
      const boards = await Promise.all(
        ['football', 'basketball', 'hockey', 'baseball'].map((sport) =>
          espnDayBoard(sport, day).catch(() => []),
        ),
      )
      event = boards.flat().find((e) => e.id === id) || null
    }

    if (!event) return empty()
    return decorate(event)
  }

  if (!/^\d+$/.test(id)) error(404, 'That match link is not valid.')

  // The event lookup is the fastest source; the league fixture feeds are a
  // cached fallback when a single-event lookup is rate limited.
  let event = await getEvent(id).catch(() => null)
  if (!event) event = await findEventInFeeds(id).catch(() => null)
  // A match page is where a reader expects the highlights most. Feeds carry
  // `strVideo` inconsistently, so a match still without one is checked against
  // its day's highlights list.
  if (event && !event.video) event = await withHighlight(event)
  // Surface the video on the returned object explicitly, so the page never has
  // to guess which shape carried it.
  const video = event?.video || ''
  // The id is well-formed but the feed did not answer: render the page with a
  // notice instead of pretending the match does not exist.
  if (!event) return empty()

  return { ...decorate(event), video }
}
