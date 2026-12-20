const MINUS = '\u2212'

const WIND_DIRECTIONS = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'] as const

const GRADUES_FORMS = ['градус', 'градуса', 'градусов'] as const

function pluralize(value: number, forms: readonly [string, string, string]): string {
  const mod10 = value % 10
  const mod100 = value % 100

  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1]
  return forms[2]
}

export function formatTemperature(value: number, withSign = false): string {
  const rounded = Math.round(value)
  const body = `${Math.abs(rounded)}°`

  if (rounded < 0) return `${MINUS}${body}`
  if (withSign && rounded > 0) return `+${body}`
  return body
}

export function formatTemperatureSpeech(value: number): string {
  const rounded = Math.round(value)
  const abs = Math.abs(rounded)
  const word = pluralize(abs, GRADUES_FORMS)

  return rounded < 0 ? `минус ${abs} ${word}` : `${abs} ${word}`
}

export function formatWindDirection(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360
  return WIND_DIRECTIONS[Math.round(normalized / 45) % WIND_DIRECTIONS.length] ?? 'С'
}

export function formatCoordinates(latitude: number, longitude: number): string {
  const latitudeLabel = latitude >= 0 ? 'с. ш.' : 'ю. ш.'
  const longitudeLabel = longitude >= 0 ? 'в. д.' : 'з. д.'

  return `${Math.abs(latitude).toFixed(4)}° ${latitudeLabel} · ${Math.abs(longitude).toFixed(4)}° ${longitudeLabel}`
}

export function formatCityClock(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  }).format(date)
}

export function formatClockWithSeconds(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    timeZone,
  }).format(date)
}

export function formatCityDate(date: Date, timeZone: string): string {
  const formatted = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone,
  }).format(date)

  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

export function formatTimezoneOffset(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'longOffset',
  }).formatToParts(date)

  const zoneName = parts.find((part) => part.type === 'timeZoneName')?.value ?? 'GMT'
  const withUtc = zoneName === 'GMT' ? 'UTC' : zoneName.replace('GMT', 'UTC')

  return withUtc
    .replace(/^UTC([+-])0(\d)/, 'UTC$1$2')
    .replace(/:00$/, '')
    .replace(/^UTC[+-]0$/, 'UTC')
}

export function formatLocalTime(localDateTime: string): string {
  const match = /T(\d{2}:\d{2})/.exec(localDateTime)
  return match?.[1] ?? localDateTime
}

export function formatLocalWeekday(localDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(localDate)
  if (!match) return localDate

  const utcDate = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  const formatted = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(utcDate)
  const label = formatted.replace('.', '')

  return label.charAt(0).toUpperCase() + label.slice(1)
}
