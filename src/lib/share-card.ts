import moonSurface from "@/assets/moon.webp"
import type { CalendarDayInfo } from "@/lib/burmese-calendar"
import { gregorianDate, holidayNames, lunarDay, lunarMonth, observanceNames } from "@/lib/day-text"
import type { Locale, LocaleCode } from "@/lib/i18n/types"
import { moonAge, moonPath } from "@/lib/moon"

const WIDTH = 1200
const HEIGHT = 630

/** The sky palette from index.css. A card travels on its own, so it carries its own colours. */
const NIGHT = {
  sky: "#0a0a0a",
  ink: "#f5f5f5",
  inkSoft: "#a3a3a3",
  red: "#ff6a60",
}

const STARS = [
  [716, 92, 1.6],
  [664, 318, 1.2],
  [1150, 118, 1.6],
  [1162, 402, 1.2],
  [1088, 566, 1.6],
  [702, 540, 1.2],
] as const

/** What a card has to carry with it: an SVG drawn as an image cannot load anything else. */
export interface ShareAssets {
  /** @font-face rules with embedded data, for weights 200, 400 and 700 */
  fontCss: string
  /** The moon's surface as a data URL */
  moon: string
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

export function buildShareCardSvg(
  day: CalendarDayInfo,
  t: Locale,
  localeCode: LocaleCode,
  assets: ShareAssets,
): string {
  const isBurmese = localeCode === "mm"
  const fallback = isBurmese ? "'Noto Sans Myanmar',sans-serif" : "sans-serif"
  const marked = [...holidayNames(day, t), ...observanceNames(day, t)].join(t.listSeparator)
  const lunar = `${lunarMonth(day, t)} ${lunarDay(day, t)}`
  const date = `${t.weekdays[day.weekday] ?? day.weekdayName}${t.listSeparator}${gregorianDate(day, t)}`

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <style>${assets.fontCss}</style>
    <clipPath id="disc"><circle cx="50" cy="50" r="50" /></clipPath>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" /></filter>
    <mask id="lit" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
      <path d="${moonPath(moonAge(day.moonPhase, day.fortnightDay), 53)}" fill="#fff" filter="url(#soft)" />
    </mask>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${NIGHT.sky}" />
  <g fill="#fff" opacity="0.5">
    ${STARS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" />`).join("")}
  </g>
  <g transform="translate(724 115) scale(4)" clip-path="url(#disc)">
    <image href="${assets.moon}" width="100" height="100" opacity="0.13" />
    <g mask="url(#lit)"><image href="${assets.moon}" width="100" height="100" /></g>
  </g>
  <g font-family="'Share',${fallback}">
    <text x="64" y="${isBurmese ? 262 : 290}" fill="${NIGHT.ink}" font-weight="200" font-size="${isBurmese ? 300 : 270}">${escapeXml(t.formatNumber(day.gregorian.day))}</text>
    <text x="72" y="456" fill="${NIGHT.ink}" font-weight="700" font-size="46">${escapeXml(lunar)}</text>
    <text x="72" y="510" fill="${NIGHT.inkSoft}" font-weight="400" font-size="28">${escapeXml(date)}</text>
    <text x="72" y="558" fill="${NIGHT.red}" font-weight="400" font-size="28">${escapeXml(marked)}</text>
  </g>
</svg>`.trim()
}

export function buildShareText(day: CalendarDayInfo, t: Locale): string {
  return [
    `${t.weekdays[day.weekday] ?? day.weekdayName}${t.listSeparator}${gregorianDate(day, t)}`,
    `${lunarMonth(day, t)} ${lunarDay(day, t)}`,
    [...holidayNames(day, t), ...observanceNames(day, t)].join(t.listSeparator),
  ]
    .filter(Boolean)
    .join("\n")
}

export function getShareFilename(day: CalendarDayInfo): string {
  const m = String(day.gregorian.month).padStart(2, "0")
  const d = String(day.gregorian.day).padStart(2, "0")
  return `mmcal-${day.gregorian.year}-${m}-${d}.png`
}

async function toDataUrl(url: string): Promise<string> {
  const blob = await (await fetch(url)).blob()
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function loadShareAssets(localeCode: LocaleCode): Promise<ShareAssets> {
  const fonts: Array<[weight: string, file: Promise<{ default: string }>]> =
    localeCode === "mm"
      ? [
          ["200", import("@/fonts/MiSansMyanmar-ExtraLight.woff2?url")],
          ["400", import("@/fonts/MiSansMyanmar-Regular.woff2?url")],
          ["700", import("@/fonts/MiSansMyanmar-Bold.woff2?url")],
        ]
      : [["100 900", import("@/fonts/Geist-Latin.woff2?url")]]

  const [moon, ...faces] = await Promise.all([
    toDataUrl(moonSurface),
    ...fonts.map(async ([weight, file]) => {
      const data = await toDataUrl((await file).default)
      return `@font-face{font-family:'Share';font-weight:${weight};src:url(${data}) format('woff2')}`
    }),
  ])
  return { moon, fontCss: faces.join("") }
}

export async function renderShareCardPng(svg: string): Promise<Blob> {
  const image = new Image()
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  await image.decode()

  const ratio = 2
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH * ratio
  canvas.height = HEIGHT * ratio
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas context not available")
  ctx.scale(ratio, ratio)

  // Safari reports the image ready before its embedded fonts are, so the first draw only wakes them.
  ctx.drawImage(image, 0, 0, WIDTH, HEIGHT)
  await new Promise((resolve) => setTimeout(resolve, 120))
  ctx.drawImage(image, 0, 0, WIDTH, HEIGHT)

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Failed to export share card"))),
      "image/png",
    )
  })
}

export async function downloadShareCardPng(svg: string, filename: string): Promise<void> {
  const url = URL.createObjectURL(await renderShareCardPng(svg))
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.rel = "noopener"
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 900)
}
