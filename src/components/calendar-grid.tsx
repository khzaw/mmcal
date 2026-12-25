import type { CalendarDayInfo } from "@/lib/burmese-calendar"
import { getGregorianMonthDays } from "@/lib/burmese-calendar"
import {
  dayAriaLabel,
  holidayNames,
  lunarDayShort,
  lunarMonth,
  observanceNames,
} from "@/lib/day-text"
import { useI18n } from "@/lib/i18n/context"
import { cn } from "@/lib/utils"
import { AnimatePresence, motion } from "framer-motion"
import { useMemo } from "react"
import { MoonGlyph } from "./moon"

const SABBATHS = [
  [0, 8],
  [1, 15],
  [2, 8],
  [3, 15],
] as const

interface CalendarGridProps {
  year: number
  month: number
  selectedJdn: number | null
  onSelectDay: (day: CalendarDayInfo) => void
  todayJdn: number
  direction?: number
}

/** The algorithm counts from Saturday; the sheet starts on Sunday. */
export const SUNDAY_FIRST = [1, 2, 3, 4, 5, 6, 0]
export const sundayColumn = (weekday: number) => (weekday + 6) % 7
export const isWeekend = (weekday: number) => weekday <= 1

export function CalendarGrid({
  year,
  month,
  selectedJdn,
  onSelectDay,
  todayJdn,
  direction = 0,
}: CalendarGridProps) {
  const { t } = useI18n()
  const days = useMemo(() => getGregorianMonthDays(year, month), [year, month])
  const lead = sundayColumn(days[0]?.weekday ?? 1)
  const weeks = Math.ceil((lead + days.length) / 7)

  return (
    <div className="flex flex-1 flex-col px-1.5 pb-2 @min-[345px]/sheet:px-2 @min-[560px]/sheet:px-4 @min-[560px]/sheet:pb-4">
      <div className="grid grid-cols-7 pt-2 @min-[560px]/sheet:pt-3">
        {SUNDAY_FIRST.map((wd) => (
          <div
            key={wd}
            className={cn(
              "pb-1.5 text-center text-note @min-[720px]/sheet:px-3 @min-[720px]/sheet:text-left @min-[900px]/sheet:text-label",
              isWeekend(wd) ? "text-red" : "text-ink-soft",
            )}
          >
            <span aria-hidden="true" className="@min-[720px]/sheet:hidden">
              {t.weekdaysShort[wd]}
            </span>
            <span className="hidden @min-[720px]/sheet:inline">{t.weekdays[wd]}</span>
          </div>
        ))}
      </div>

      <div className="relative flex flex-1 flex-col overflow-x-clip">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={`${year}-${month}`}
            custom={direction}
            variants={{
              from: (d: number) => ({ x: d * 40, opacity: 0 }),
              to: (d: number) => ({ x: d * -40, opacity: 0 }),
              rest: { x: 0, opacity: 1 },
            }}
            initial="from"
            animate="rest"
            exit="to"
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="grid flex-1 grid-cols-7 [--row:3.875rem] short:[--row:3.5rem] @min-[560px]/sheet:[--row:4rem] @min-[720px]/sheet:[--row:5rem] print:[--row:4rem]!"
            style={{
              // The spare share lets one busy week grow before the page has to scroll.
              gridTemplateRows: `repeat(${weeks}, minmax(max(var(--row), calc((100dvh - var(--chrome)) / ${weeks + 0.7})), auto))`,
            }}
          >
            {Array.from({ length: lead }, (_, i) => (
              <span key={`lead-${i}`} className="border-t border-rule" />
            ))}
            {days.map((day) => (
              <DayCell
                key={day.jdn}
                day={day}
                isToday={day.jdn === todayJdn}
                isSelected={day.jdn === selectedJdn}
                onSelect={onSelectDay}
              />
            ))}
            {Array.from({ length: weeks * 7 - lead - days.length }, (_, i) => (
              <span key={`trail-${i}`} className="border-t border-rule" />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <MonthNotes days={days} onSelectDay={onSelectDay} />
    </div>
  )
}

interface DayCellProps {
  day: CalendarDayInfo
  isToday: boolean
  isSelected: boolean
  onSelect: (day: CalendarDayInfo) => void
}

function DayCell({ day, isToday, isSelected, onSelect }: DayCellProps) {
  const { t } = useI18n()
  const holidays = holidayNames(day, t)
  const observances = observanceNames(day, t)
  const isHoliday = holidays.length > 0
  const startsMonth = day.moonPhase === 0 && day.fortnightDay === 1

  const isPrincipalMoon = day.moonPhase === 1 || day.moonPhase === 3

  return (
    <button
      type="button"
      onClick={() => onSelect(day)}
      aria-label={dayAriaLabel(day, t)}
      aria-current={isToday ? "date" : undefined}
      aria-pressed={isSelected}
      className="group relative border-t border-rule text-left outline-none"
    >
      {isSelected && (
        <motion.span
          layoutId="selected-day"
          transition={{ type: "spring", stiffness: 420, damping: 36, mass: 0.6 }}
          className="absolute inset-0.5 rounded-xl bg-selected @min-[720px]/sheet:inset-1"
        />
      )}
      <span
        className={cn(
          "relative flex h-full flex-col items-center rounded-xl pt-0.5 pb-1.5",
          "@min-[720px]/sheet:items-stretch @min-[720px]/sheet:px-3 @min-[720px]/sheet:pt-1",
          "group-focus-visible:outline-2 group-focus-visible:-outline-offset-4 group-focus-visible:outline-ink",
        )}
      >
        <span className="flex items-center justify-between">
          <span
            className={cn(
              "type-numeral relative leading-[calc(var(--size)*var(--disc))] [--size:1.5rem] short:[--size:1.3125rem]",
              "@min-[560px]/sheet:[--size:1.75rem] @min-[900px]/sheet:[--size:2rem] print:[--size:1.5rem]!",
              isToday ? "text-sheet" : (isHoliday || isWeekend(day.weekday)) && "text-red",
            )}
          >
            {isToday && (
              <span className="absolute top-[calc(50%+var(--size)*var(--disc-shift))] left-1/2 size-[calc(var(--size)*var(--disc))] -translate-1/2 rounded-full bg-ink" />
            )}
            <span className="relative">{t.formatNumber(day.gregorian.day)}</span>
          </span>
          {day.sabbath === 1 && (
            <MoonGlyph
              phase={day.moonPhase}
              fortnightDay={day.fortnightDay}
              className="absolute top-1.5 right-0.5 size-2 @min-[560px]/sheet:right-2 @min-[560px]/sheet:size-3 @min-[720px]/sheet:static @min-[720px]/sheet:size-4 @min-[900px]/sheet:size-[1.125rem]"
            />
          )}
        </span>

        {/* Narrow sheet: the lunar day in its shortest form. */}
        <span
          className={cn(
            "mt-px text-[0.6875rem] leading-[1.5] whitespace-nowrap [word-spacing:-0.06em] @min-[345px]/sheet:[word-spacing:normal] @min-[360px]/sheet:text-[0.71875rem] @min-[560px]/sheet:text-[0.8125rem] @min-[720px]/sheet:hidden",
            isPrincipalMoon ? "font-semibold text-ink" : "text-ink-soft",
          )}
        >
          {t.moonPhasesShort[day.moonPhase]}
          {!isPrincipalMoon && ` ${t.formatNumber(day.fortnightDay)}`}
        </span>

        {/* Wide sheet: everything in words. */}
        <span className="mt-1 hidden min-w-0 flex-col text-[0.8125rem] leading-[1.65] @min-[720px]/sheet:flex @min-[900px]/sheet:text-label print:text-[0.8125rem]!">
          <span className={isPrincipalMoon || startsMonth ? "font-medium" : "text-ink-soft"}>
            {startsMonth && `${lunarMonth(day, t)} `}
            <span className="whitespace-nowrap">{lunarDayShort(day, t)}</span>
          </span>
          {holidays.map((name) => (
            <span key={name} className="font-medium text-red">
              {name}
            </span>
          ))}
          {observances.map((name) => (
            <span key={name} className="text-ink-soft">
              {name}
            </span>
          ))}
        </span>
      </span>
    </button>
  )
}

/**
 * The foot of the sheet. Where cells are too narrow for names, the month's marked days are listed
 * here, the way printed calendars do it. The key to the moons follows.
 */
function MonthNotes({
  days,
  onSelectDay,
}: {
  days: CalendarDayInfo[]
  onSelectDay: (day: CalendarDayInfo) => void
}) {
  const { t } = useI18n()
  const marked = days.filter((d) => d.holidays.length + d.holidays2.length > 0)

  return (
    <footer className="flex flex-col gap-3 border-t border-rule px-2.5 pt-3 pb-1 @min-[560px]/sheet:flex-row @min-[560px]/sheet:items-baseline @min-[560px]/sheet:justify-between @min-[560px]/sheet:gap-6 @min-[560px]/sheet:pt-2 @min-[560px]/sheet:pb-0 @min-[720px]/sheet:pt-3">
      {marked.length > 0 && (
        <section className="min-w-0 @min-[560px]/sheet:flex-1 @min-[720px]/sheet:hidden">
          <h3 className="text-note text-ink-soft @min-[560px]/sheet:sr-only">{t.ui.daysToNote}</h3>
          <ul className="@min-[560px]/sheet:flex @min-[560px]/sheet:flex-wrap @min-[560px]/sheet:gap-x-5">
            {marked.map((day) => (
              <li key={day.jdn}>
                <button
                  type="button"
                  onClick={() => onSelectDay(day)}
                  className="-mx-2 flex w-[calc(100%+1rem)] items-baseline gap-3 rounded-xl px-2 text-left hover:bg-wash @min-[560px]/sheet:gap-2"
                >
                  <span
                    className={cn(
                      "type-numeral w-8 [--size:1.25rem] @min-[560px]/sheet:w-auto",
                      day.holidays.length > 0 && "text-red",
                    )}
                  >
                    {t.formatNumber(day.gregorian.day)}
                  </span>
                  <span className="flex min-w-0 flex-col text-body leading-[1.8] @min-[560px]/sheet:flex-row @min-[560px]/sheet:gap-2 @min-[560px]/sheet:text-label @min-[560px]/sheet:leading-[1.8]">
                    {holidayNames(day, t).map((name) => (
                      <span key={name} className="text-red">
                        {name}
                      </span>
                    ))}
                    {observanceNames(day, t).map((name) => (
                      <span key={name}>{name}</span>
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <MoonKey />
    </footer>
  )
}

/** The four small moons mark the four sabbaths of a lunar month. */
function MoonKey() {
  const { t } = useI18n()
  return (
    <p className="flex shrink-0 items-center gap-1.5 text-note text-ink-soft">
      {SABBATHS.map(([phase, day]) => (
        <MoonGlyph key={phase} phase={phase} fortnightDay={day} className="size-3" />
      ))}
      <span className="ml-1">{t.astro.Sabbath ?? "Sabbath"}</span>
    </p>
  )
}
