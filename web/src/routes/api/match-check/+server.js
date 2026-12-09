import { json } from '@sveltejs/kit'
import { getEvent, findEventInFeeds, withHighlight } from '#lib/server/sportsdb'

/**
 * Reports what the match page's loader actually resolved for an event,
 * including whether a highlight video was found. The rendered page cannot show
 * this to a reader (the aside is easy to miss), and the player only mounts on a
 * press, so this answers "is there a video?" directly.
 */
export async function GET({ url }) {
  const id = url.searchParams.get('id') || ''
  if (!/^\d+$/.test(id)) return json({ ok: false, reason: 'Give a numeric event id.' }, { status: 400 })

  const direct = await getEvent(id).catch(() => null)
  let event = direct
  let viaFeed = false
  if (!event) {
    event = await findEventInFeeds(id).catch(() => null)
    viaFeed = Boolean(event)
  }

  const beforeFill = event?.video || ''
  if (event && !event.video) event = await withHighlight(event)

  return json({
    ok: true,
    id,
    resolvedFrom: direct ? 'lookupevent' : viaFeed ? 'league feed' : 'nothing',
    name: event ? `${event.home?.name ?? ''} vs ${event.away?.name ?? ''}`.trim() : null,
    video: event?.video || null,
    videoFromLookup: beforeFill || null,
    thumb: event?.thumb || null,
    stats: event?.stats?.length ?? 0,
  })
}
