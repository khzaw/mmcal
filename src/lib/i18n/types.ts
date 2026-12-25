export type LocaleCode = "mm" | "en"

export type ExplainKey =
  | "myanmarYear"
  | "sasanaYear"
  | "yearType"
  | "mahabote"
  | "nakhat"
  | "nagahle"

export interface Locale {
  code: LocaleCode
  name: string
  gregorianMonths: string[]
  myanmarMonths: Record<number, string>
  /** Waso in a watat year, when First Waso comes before it */
  secondWaso: string
  weekdays: string[]
  /** One syllable each, for columns too narrow for the full name */
  weekdaysShort: string[]
  moonPhases: string[]
  /** Full and new moon only, for narrow cells. Other phases show their number. */
  moonPhasesShort: string[]
  yearTypes: string[]
  mahabote: string[]
  nakhat: string[]
  nagahle: string[]
  holidays: Record<string, string>
  astro: Record<string, string>
  ui: Record<string, string>
  explain: Record<ExplainKey, string>
  listSeparator: string
  formatNumber: (n: number) => string
  formatDate: (month: string, day: string, year: string) => string
  formatFortnightDay: (phase: string, day: string) => string
  formatPhaseDay: (phase: string) => string
  formatLunarSpan: (months: string, years: string) => string
}
