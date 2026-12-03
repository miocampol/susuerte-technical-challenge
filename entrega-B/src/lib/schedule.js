/**
 * Turns horario strings from puntos-de-venta.json, such as
 * "Lun a sáb 8:00 a. m. – 8:00 p. m.", into a live open/closed status.
 * Times are evaluated in Colombia's timezone, whatever the visitor's device says.
 * Assumption: public holidays are not considered.
 */
import { normalize } from './text.js'

const DAY_INDEX = { dom: 0, lun: 1, mar: 2, mie: 3, jue: 4, vie: 5, sab: 6 }
const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const TIME_RE = /(\d{1,2}):(\d{2})\s*([ap])\.?\s*m\.?/gi
const CLOSING_SOON_MINUTES = 60

/** Returns { days: number[], open: minutes, close: minutes } or null when the text can't be read. */
export function parseSchedule(text) {
  if (!text) return null
  const plain = normalize(text)
  const range = plain.match(/^(dom|lun|mar|mie|jue|vie|sab)\w*\s+a\s+(dom|lun|mar|mie|jue|vie|sab)/)
  const times = [...plain.matchAll(TIME_RE)]
  if (!range || times.length < 2) return null

  const start = DAY_INDEX[range[1]]
  const end = DAY_INDEX[range[2]]
  const days = []
  for (let d = start; ; d = (d + 1) % 7) {
    days.push(d)
    if (d === end) break
  }

  const toMinutes = ([, h, m, meridiem]) => {
    let hours = Number(h) % 12
    if (meridiem.toLowerCase() === 'p') hours += 12
    return hours * 60 + Number(m)
  }
  return { days, open: toMinutes(times[0]), close: toMinutes(times[1]) }
}

/** Current weekday (0 = domingo) and minutes since midnight in America/Bogota. */
export function bogotaNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type) => parts.find((p) => p.type === type)?.value
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

/** 1200 → "8:00 p. m." (Colombian format). */
export function formatTime(totalMinutes) {
  const h24 = Math.floor(totalMinutes / 60) % 24
  const m = String(totalMinutes % 60).padStart(2, '0')
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${m} ${h24 < 12 ? 'a. m.' : 'p. m.'}`
}

/**
 * @returns {{ state: 'open'|'closing'|'closed'|'unknown', label: string, detail: string }}
 */
export function getStatus(horario, now = bogotaNow()) {
  const schedule = typeof horario === 'string' ? parseSchedule(horario) : horario
  if (!schedule) return { state: 'unknown', label: 'Horario', detail: horario ?? '' }

  const { days, open, close } = schedule
  const { day, minutes } = now
  const openToday = days.includes(day)

  if (openToday && minutes >= open && minutes < close) {
    const left = close - minutes
    if (left <= CLOSING_SOON_MINUTES) {
      return { state: 'closing', label: 'Cierra pronto', detail: `Cierra a las ${formatTime(close)}` }
    }
    return { state: 'open', label: 'Abierto ahora', detail: `Cierra a las ${formatTime(close)}` }
  }

  if (openToday && minutes < open) {
    return { state: 'closed', label: 'Cerrado', detail: `Abre hoy a las ${formatTime(open)}` }
  }

  for (let offset = 1; offset <= 7; offset++) {
    const next = (day + offset) % 7
    if (days.includes(next)) {
      const when = offset === 1 ? 'mañana' : `el ${DAY_NAMES[next]}`
      return { state: 'closed', label: 'Cerrado', detail: `Abre ${when} a las ${formatTime(open)}` }
    }
  }
  return { state: 'closed', label: 'Cerrado', detail: '' }
}

export const isOpen = (status) => status.state === 'open' || status.state === 'closing'
