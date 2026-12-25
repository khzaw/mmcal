import type { CalendarDayInfo } from "@/lib/burmese-calendar"
import { cal_pyathada, cal_yatyaza } from "@/lib/burmese-calendar"
import type { Locale } from "@/lib/i18n/types"

const FULL_MOON = 1
const NEW_MOON = 3
const WASO = 4

export type SignTone = "good" | "bad" | "plain"

export interface DaySign {
  key: string
  label: string
  tone: SignTone
}

/** In a watat year Waso comes twice, and the regular one is called the second. */
export function lunarMonth(day: CalendarDayInfo, t: Locale): string {
  if (day.myanmar.mm === WASO && day.myanmar.myt > 0) return t.secondWaso
  return t.myanmarMonths[day.myanmar.mm] ?? day.monthName
}

/** The fortnight half and day, without the month: လဆန်း ၇ ရက်, လပြည့်နေ့. */
export function lunarDay(day: CalendarDayInfo, t: Locale): string {
  const phase = t.moonPhases[day.moonPhase] ?? day.moonPhaseName
  if (day.moonPhase === FULL_MOON || day.moonPhase === NEW_MOON) return t.formatPhaseDay(phase)
  return t.formatFortnightDay(phase, t.formatNumber(day.fortnightDay))
}

/** The label under a date in the month grid, where the word ရက် would only repeat. */
export function lunarDayShort(day: CalendarDayInfo, t: Locale): string {
  const phase = t.moonPhases[day.moonPhase] ?? day.moonPhaseName
  if (day.moonPhase === FULL_MOON || day.moonPhase === NEW_MOON) return phase
  return `${phase} ${t.formatNumber(day.fortnightDay)}`
}

export function gregorianDate(day: CalendarDayInfo, t: Locale): string {
  const { year, month, day: d } = day.gregorian
  return t.formatDate(t.gregorianMonths[month - 1] ?? "", t.formatNumber(d), t.formatNumber(year))
}

/** The Myanmar year and lunar months a Gregorian month runs across. */
export function lunarSpan(days: CalendarDayInfo[], t: Locale): string {
  const first = days[0]
  const last = days[days.length - 1]
  if (!first || !last) return ""
  const join = (a: string, b: string) => (a === b ? a : `${a} – ${b}`)
  return t.formatLunarSpan(
    join(lunarMonth(first, t), lunarMonth(last, t)),
    join(t.formatNumber(first.myanmar.my), t.formatNumber(last.myanmar.my)),
  )
}

export function holidayNames(day: CalendarDayInfo, t: Locale): string[] {
  return day.holidays.map((h) => t.holidays[h] ?? h)
}

/** Days people mark that are not public holidays. */
export function observanceNames(day: CalendarDayInfo, t: Locale): string[] {
  return day.holidays2.map((h) => t.holidays[h] ?? h)
}

/** Sabbath and astrological marks, most consulted first. */
export function daySigns(day: CalendarDayInfo, t: Locale): DaySign[] {
  const signs: DaySign[] = []
  const add = (key: string, tone: SignTone) => signs.push({ key, label: t.astro[key] ?? key, tone })

  if (day.sabbath === 1) add("Sabbath", "plain")
  if (day.sabbath === 2) add("Sabbath Eve", "plain")
  if (cal_yatyaza(day.myanmar.mm, day.weekday) === 1) add("Yatyaza", "good")

  const pyathada = cal_pyathada(day.myanmar.mm, day.weekday)
  if (pyathada === 1) add("Pyathada", "bad")
  if (pyathada === 2) add("Afternoon Pyathada", "bad")

  for (const mark of day.astro) add(mark, "plain")
  return signs
}

/** One spoken sentence for a date button. */
export function dayAriaLabel(day: CalendarDayInfo, t: Locale): string {
  return [
    t.weekdays[day.weekday],
    gregorianDate(day, t),
    `${lunarMonth(day, t)} ${lunarDay(day, t)}`,
    ...holidayNames(day, t),
    ...observanceNames(day, t),
    day.sabbath === 1 ? (t.astro.Sabbath ?? "Sabbath") : "",
  ]
    .filter(Boolean)
    .join(t.listSeparator)
}
