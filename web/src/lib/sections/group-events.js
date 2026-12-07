import { formatDay, isSameDay } from '#lib/utils'

/** Split a flat event list into day groups, ordered by kickoff. */
export function groupByDay(events = []) {
  const sorted = [...events].sort((a, b) => new Date(a.kickoff) - new Date(b.kickoff))
  const groups = new Map()

  for (const event of sorted) {
    const date = new Date(event.kickoff)
    const key = Number.isNaN(date.getTime()) ? 'tbc' : date.toISOString().slice(0, 10)
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        label: Number.isNaN(date.getTime()) ? 'Date to be confirmed' : formatDay(date),
        events: [],
      })
    }
    groups.get(key).events.push(event)
  }

  return [...groups.values()]
}

export function splitLive(events = []) {
  const live = []
  const rest = []
  for (const event of events) {
    const finished = ['FT', 'AET', 'PEN', 'FINISHED', 'POSTP', 'CANC'].includes(
      String(event.status).toUpperCase(),
    )
    const hasScore = event.home?.score !== null && event.away?.score !== null
    const started = new Date(event.kickoff).getTime() <= Date.now()
    if (!finished && hasScore && started) live.push(event)
    else rest.push(event)
  }
  return { live, rest }
}

export function isToday(event, date = new Date()) {
  return isSameDay(new Date(event.kickoff), date)
}
