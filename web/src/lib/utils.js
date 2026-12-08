import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Merge tailwind classes, clsx-style. */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatTime(date, timeZone) {
  if (!date) return '--:--'
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(date)
}

export function isSameDay(a, b, timeZone = 'UTC') {
  if (!a || !b) return false
  const fmt = new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone })
  return fmt.format(a) === fmt.format(b)
}

export function formatDay(date, timeZone = 'UTC') {
  if (!date) return ''
  const today = new Date()
  const opts = { weekday: 'short', day: 'numeric', month: 'short', timeZone }
  const dayLabel = new Intl.DateTimeFormat('en-GB', opts).format(date)
  const sameDay = (a, b) =>
    new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone }).format(a) ===
    new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone }).format(b)
  const tomorrow = new Date(today.getTime() + 86400000)
  const yesterday = new Date(today.getTime() - 86400000)
  if (sameDay(date, today)) return `Today · ${dayLabel}`
  if (sameDay(date, tomorrow)) return `Tomorrow · ${dayLabel}`
  if (sameDay(date, yesterday)) return `Yesterday · ${dayLabel}`
  return dayLabel
}

export function initials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return '??'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

/** "Round 14" for numeric rounds, otherwise the season label. */
export function roundLabel(event) {
  const round = String(event?.round ?? '')
  if (/^\d+$/.test(round)) return `Round ${round}`
  if (event?.season) return event.season
  return 'Fixture'
}

/** Win/draw/loss tokens from TheSportsDB's strForm, newest first. */
export function formTokens(form) {
  if (!form) return []
  return String(form)
    .replace(/[^WDL]/gi, '')
    .toUpperCase()
    .slice(-5)
    .split('')
}


/** Statuses that mean the match is over, whatever sport reported them. */
const FINISHED = new Set(['FT', 'AET', 'PEN', 'FINISHED', 'AP', 'AWD', 'WO', 'ABD', 'CANC'])
const NOT_STARTED = new Set(['NS', 'TBD', 'TBC', 'POSTP', 'PST', 'SUSP', '', 'NULL'])

export function isFinished(event) {
  return FINISHED.has(String(event?.status || '').toUpperCase())
}

export function isPostponed(event) {
  if (event?.postponed) return true
  return ['POSTP', 'PST', 'CANC'].includes(String(event?.status || '').toUpperCase())
}

/** Only kickoff-time proximity decides "in play"; statuses win when present. */
export function isLive(event, { windowMinutes = 200 } = {}) {
  if (!event) return false
  const status = String(event.status || '').toUpperCase()
  if (FINISHED.has(status)) return false
  if (event.home?.score === null || event.away?.score === null) return false
  const kickoff = new Date(event.kickoff)
  if (Number.isNaN(kickoff.getTime())) return false
  const minutes = (Date.now() - kickoff.getTime()) / 60000
  return minutes > -5 && minutes < windowMinutes
}

/** Short, human status label shared by every score row. */
export function statusLabel(event, kickoff) {
  if (isLive(event)) return 'Live'
  if (isFinished(event)) return 'Full time'
  if (isPostponed(event)) return 'Postponed'
  if (NOT_STARTED.has(String(event?.status || '').toUpperCase()) || Number.isNaN(kickoff?.getTime?.())) {
    return Number.isNaN(kickoff?.getTime?.()) ? 'Time to be confirmed' : 'Not started'
  }
  return 'Not started'
}

/**
 * A window of days around today, for the date rail. Pure UTC so the labels match
 * the UTC kick-off times the API returns.
 */
export function dayWindow(back = 3, forward = 4) {
  const out = []
  const base = new Date()
  const start = Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate())
  for (let i = -back; i <= forward; i++) {
    const d = new Date(start + i * 86_400_000)
    out.push({
      iso: d.toISOString().slice(0, 10),
      weekday: new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' }).format(d),
      day: String(d.getUTCDate()),
      month: new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(d),
      offset: i,
    })
  }
  return out
}

/** Validate a `?day=` query value; returns today's ISO date when unusable. */
export function normaliseDay(value) {
  const today = new Date().toISOString().slice(0, 10)
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return today
  const parsed = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return today
  return value
}

/** "Tuesday 9 December" for a page subtitle. */
export function longDate(iso) {
  const d = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return ''
  const today = new Date().toISOString().slice(0, 10)
  if (iso === today) return 'Today'
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)
  if (iso === yesterday) return 'Yesterday'
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
  if (iso === tomorrow) return 'Tomorrow'
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(d)
}
