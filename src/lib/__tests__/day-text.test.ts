import { cal_pyathada, cal_yatyaza, getDayInfo, w2j } from "@/lib/burmese-calendar"
import type { CalendarDayInfo } from "@/lib/burmese-calendar"
import { getGregorianMonthDays } from "@/lib/burmese-calendar"
import {
  dayAriaLabel,
  daySigns,
  gregorianDate,
  holidayNames,
  lunarDay,
  lunarDayShort,
  lunarMonth,
  lunarSpan,
} from "@/lib/day-text"
import { en } from "@/lib/i18n/en"
import { mm } from "@/lib/i18n/mm"
import { describe, expect, it } from "vitest"

const on = (y: number, m: number, d: number) => getDayInfo(Math.round(w2j(y, m, d)))

describe("lunar dates", () => {
  it("counts ordinary days and names full and new moon days", () => {
    expect(lunarDay(on(2026, 12, 25), mm)).toBe("လဆုတ် ၁ ရက်")
    expect(lunarDay(on(2026, 12, 24), mm)).toBe("လပြည့်နေ့")
    expect(lunarDay(on(2026, 12, 9), mm)).toBe("လကွယ်နေ့")
    expect(lunarDay(on(2026, 12, 25), en)).toBe("Waning 1")
    expect(lunarDay(on(2026, 12, 24), en)).toBe("Full Moon")
    expect(lunarDayShort(on(2026, 12, 25), mm)).toBe("လဆုတ် ၁")
  })

  it("tells the two Wasos of a watat year apart", () => {
    const labels = new Set(
      [...getGregorianMonthDays(2026, 6), ...getGregorianMonthDays(2026, 7)].map((d) =>
        lunarMonth(d, mm),
      ),
    )
    expect(labels).toContain("ပထမဝါဆို")
    expect(labels).toContain("ဒုတိယဝါဆို")
    expect(labels).not.toContain("ဝါဆို")
  })

  it("keeps plain Waso in a common year", () => {
    const labels = getGregorianMonthDays(2025, 7).map((d) => lunarMonth(d, mm))
    expect(labels).toContain("ဝါဆို")
  })
})

describe("lunarSpan", () => {
  it("shows the months a Gregorian month crosses", () => {
    expect(lunarSpan(getGregorianMonthDays(2026, 12), mm)).toBe("၁၃၈၈ ခုနှစ်၊ တန်ဆောင်မုန်း – နတ်တော်")
    expect(lunarSpan(getGregorianMonthDays(2026, 12), en)).toBe("Tazaungmon – Nadaw 1388 ME")
  })

  it("shows both years around Thingyan", () => {
    expect(lunarSpan(getGregorianMonthDays(2026, 4), mm)).toContain("၁၃၈၇ – ၁၃၈၈")
  })
})

describe("gregorianDate", () => {
  it("follows each language's order", () => {
    expect(gregorianDate(on(2026, 12, 25), mm)).toBe("၂၀၂၆ ဒီဇင်ဘာ ၂၅")
    expect(gregorianDate(on(2026, 12, 25), en)).toBe("December 25, 2026")
  })
})

describe("daySigns", () => {
  const base = on(2026, 12, 25)
  const make = (partial: Partial<CalendarDayInfo>): CalendarDayInfo => ({
    ...base,
    astro: [],
    sabbath: 0,
    ...partial,
  })

  it("marks yatyaza good and pyathada bad", () => {
    for (let month = 1; month <= 12; month++) {
      for (let weekday = 0; weekday <= 6; weekday++) {
        const signs = daySigns(make({ myanmar: { ...base.myanmar, mm: month }, weekday }), mm)
        expect(signs.some((s) => s.tone === "good")).toBe(cal_yatyaza(month, weekday) === 1)
        expect(signs.some((s) => s.tone === "bad")).toBe(cal_pyathada(month, weekday) > 0)
      }
    }
  })

  it("includes every astrological mark, translated", () => {
    const signs = daySigns(make({ astro: ["Thamanyo", "Nagapor", "Shanyat"], sabbath: 1 }), mm)
    const labels = signs.map((s) => s.label)
    expect(labels).toContain(mm.astro.Sabbath)
    expect(labels).toContain(mm.astro.Thamanyo)
    expect(labels).toContain(mm.astro.Nagapor)
    expect(labels).toContain(mm.astro.Shanyat)
  })
})

describe("names", () => {
  it("translates holidays and falls back to the key", () => {
    expect(holidayNames(on(2026, 12, 25), mm)).toEqual(["ခရစ္စမတ်နေ့"])
    expect(holidayNames(on(2026, 12, 25), en)).toEqual(["Christmas Day"])
  })

  it("describes a whole day for screen readers", () => {
    expect(dayAriaLabel(on(2026, 12, 25), en)).toBe(
      "Friday, December 25, 2026, Nadaw Waning 1, Christmas Day",
    )
  })
})
