export function localDay(timeZone: string, today: Date = new Date()): string {
  const pieces = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(today)
  const parts = Object.fromEntries(pieces.map(({ type, value }) => [type, value]))
  return [parts.year, parts.month, parts.day].join('-')
}

export function addDays(isoDay: string, days: number): string {
  const date = new Date(isoDay + 'T12:00:00.000Z')
  if (Number.isNaN(date.valueOf())) throw new Error('Invalid calendar day')
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function prettyDay(day: string, locale = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short', day: '2-digit', month: 'short', timeZone: 'UTC'
  }).format(new Date(day + 'T12:00:00Z'))
}

export function formatTime(isoDate: string, timeZone: string, locale = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone
  }).format(new Date(isoDate))
}

export function formatDateTime(isoDate: string, timeZone: string, locale = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZone
  }).format(new Date(isoDate))
}

export function formatPrice(price: string | number, locale = 'pt-BR'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' }).format(Number(price))
}
