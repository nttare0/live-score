import { getRecentHighlights, getWeekHighlights, startOfWeek } from '#lib/server/sportsdb'
import { normaliseDay, dayWindow, longDate } from '#lib/utils'

export async function load({ url }) {
  const day = normaliseDay(url.searchParams.get('day'))
  const today = new Date().toISOString().slice(0, 10)
  const explicit = url.searchParams.get('day')

  // `?week=1` (or any value) switches the page from one day to a whole week.
  const mode = url.searchParams.get('week') !== null ? 'week' : 'day'

  if (mode === 'week') {
    const week = await getWeekHighlights(day)
    const thisWeekStart = startOfWeek(today)
    const selectedStart = startOfWeek(day)

    // Previous and next week, as links.
    const shift = (iso, delta) => {
      const d = new Date(`${iso}T00:00:00Z`)
      d.setUTCDate(d.getUTCDate() + delta * 7)
      return d.toISOString().slice(0, 10)
    }

    return {
      mode,
      day,
      days: dayWindow(3, 5),
      isToday: selectedStart === thisWeekStart,
      rangeLabel: `${longDate(week.start)} – ${longDate(week.end)}`,
      groups: week.groups.map((group) => ({
        ...group,
        label: longDate(group.day),
      })),
      items: [],
      error: week.error,
      // Days that answered, when some were throttled.
      partial: week.partial,
      total: week.total,
      isOlderDay: false,
      askedForLabel: '',
      prevWeek: shift(week.start, -1),
      nextWeek: shift(week.start, 1),
      thisWeek: thisWeekStart,
    }
  }

  // The per-day feed is sparse, so without an explicit `?day=` the page first
  // tries today and then walks back to the most recent day that has videos.
  const result = explicit
    ? await getRecentHighlights(day, 0)
    : await getRecentHighlights(day, 6)

  return {
    mode,
    day: result.day || day,
    days: dayWindow(3, 5),
    isToday: result.day === today,
    dayLabel: longDate(result.day || day),
    groups: [],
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
    rangeLabel: '',
    prevWeek: '',
    nextWeek: '',
    thisWeek: '',
    partial: 0,
  }
}
