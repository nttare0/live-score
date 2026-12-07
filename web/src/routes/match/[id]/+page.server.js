import { error } from '@sveltejs/kit'
import { getEvent } from '#lib/server/sportsdb'

export async function load({ params }) {

  if (!/^\d+$/.test(params.id)) error(404, 'That match link is not valid.')

  const event = await getEvent(params.id).catch(() => null)
  if (!event) {
    // The id is well-formed but the feed did not answer: render the page with a
    // notice instead of pretending the match does not exist.
    return {
      event: null,
      unavailable: true,
      finished: false,
      live: false,
      minutes: null,
      updatedAt: new Date().toISOString(),
    }
  }

  const kickoff = new Date(event.kickoff)
  const minutes = Number.isNaN(kickoff.getTime())
    ? null
    : Math.max(0, Math.floor((Date.now() - kickoff.getTime()) / 60000))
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
