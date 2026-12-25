import { type CalendarDayInfo, getDayInfo, w2j } from "@/lib/burmese-calendar"
import { en } from "@/lib/i18n/en"
import { mm } from "@/lib/i18n/mm"
import { describe, expect, it } from "vitest"
import { buildShareCardSvg, buildShareText, getShareFilename } from "../share-card"

const assets = { fontCss: "@font-face{}", moon: "data:moon" }
const christmas = getDayInfo(Math.round(w2j(2026, 12, 25)))
const makeDay = (partial: Partial<CalendarDayInfo>): CalendarDayInfo => ({
  ...christmas,
  ...partial,
})

describe("share card helpers", () => {
  it("builds share text in English", () => {
    expect(buildShareText(christmas, en)).toBe(
      "Friday, December 25, 2026\nNadaw Waning 1\nChristmas Day",
    )
  })

  it("builds share text in Burmese", () => {
    expect(buildShareText(christmas, mm)).toBe("သောကြာ၊ ၂၀၂၆ ဒီဇင်ဘာ ၂၅\nနတ်တော် လဆုတ် ၁ ရက်\nခရစ္စမတ်နေ့")
  })

  it("leaves out the holiday line on an ordinary day", () => {
    const day = makeDay({ holidays: [], holidays2: [] })
    expect(buildShareText(day, en).split("\n")).toHaveLength(2)
  })

  it("escapes xml-unsafe text inside SVG output", () => {
    const svg = buildShareCardSvg(makeDay({ holidays: ['A&B <tag> "x"'] }), en, "en", assets)
    expect(svg).toContain("A&amp;B &lt;tag&gt; &quot;x&quot;")
  })

  it("carries its fonts and moon with it", () => {
    const svg = buildShareCardSvg(christmas, mm, "mm", assets)
    expect(svg).toContain("@font-face{}")
    expect(svg).toContain('href="data:moon"')
  })

  it("creates stable png filenames", () => {
    const day = makeDay({ gregorian: { year: 2026, month: 2, day: 4 } })
    expect(getShareFilename(day)).toBe("mmcal-2026-02-04.png")
  })
})
