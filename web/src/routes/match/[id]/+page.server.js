import { error } from '@sveltejs/kit'
import { getEvent } from '#lib/server/sportsdb'

export async function load({ params }) {

  const event = await getEvent(params.id).catch(() => null)
  if (!event) error(404, 'Match not found.')

  const kickoff = new Date(event.kickoff)
  const minutes = Number.isNaN(kickoff.getTime())
    ? null
    : Math.max(0, Math.floor((Date.now() - kickoff.getTime()) / 60000))
  const finished = ['FT', 'AET', 'PEN', 'FINISHED'].includes(String(event.status).toUpperCase())
  const live = !finished && minutes !== null && minutes >= 0 && minutes < 200

  return {
    event,
    finished,
    live,
    minutes,
    updatedAt: new Date().toISOString(),
    currentYear: new Date().getUTCFullYear(),
  }
}
