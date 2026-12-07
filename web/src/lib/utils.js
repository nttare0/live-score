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

