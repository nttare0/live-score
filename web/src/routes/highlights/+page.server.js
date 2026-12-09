import { getRecentHighlights } from '#lib/server/sportsdb'
import { normaliseDay, dayWindow, longDate } from '#lib/utils'

export async function load({ url }) {
  const day = normaliseDay(url.searchParams.get('day'))
  const today = new Date().toISOString().slice(0, 10)

  // The per-day feed is sparse, so without an explicit `?day=` the page first
  // tries today and then walks back to the most recent day that has videos.
  const explicit = url.searchParams.get('day')
  const result = explicit
    ? await getRecentHighlights(day, 0)
    : await getRecentHighlights(day, 6)

  return {
    isToday: result.day === today,
    dayLabel: longDate(result.day || day),
    days: dayWindow(3, 5),
    items: result.items,
    error: result.error,
    // True when we looked back and are showing an older day's highlights.
    isOlderDay: Boolean(result.askedFor && result.day && result.day !== result.askedFor),
    askedForLabel: result.askedFor ? longDate(result.askedFor) : '',
    total: result.items.length,
    bySport: result.items.reduce((map, item) => {
      const key = item.sport || 'Other'
      map[key] = (map[key] || 0) + 1
      return map
    }, {}),
  }
}
