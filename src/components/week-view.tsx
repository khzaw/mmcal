import type { CalendarDayInfo } from "@/lib/burmese-calendar"
import { getDayInfo, w2j } from "@/lib/burmese-calendar"
import {
  dayAriaLabel,
  daySigns,
  holidayNames,
  lunarDay,
  lunarMonth,
  observanceNames,
} from "@/lib/day-text"
import { useI18n } from "@/lib/i18n/context"
import { cn } from "@/lib/utils"
import { AnimatePresence, motion } from "framer-motion"
import { useMemo } from "react"
import { isWeekend, sundayColumn } from "./calendar-grid"
import { MoonDisc } from "./moon"

interface WeekViewProps {
  year: number
  month: number
  day: number
  selectedJdn: number | null
  onSelectDay: (day: CalendarDayInfo) => void
  todayJdn: number
  direction?: number
}

/** Seven full-width lines, so every name and mark of a day fits without being cut. */
export function WeekView({
  year,
  month,
  day,
  selectedJdn,
  onSelectDay,
  todayJdn,
  direction = 0,
}: WeekViewProps) {
  const week = useMemo(() => {
    const jdn = Math.round(w2j(year, month, day))
    const sunday = jdn - sundayColumn(getDayInfo(jdn).weekday)
    return Array.from({ length: 7 }, (_, i) => getDayInfo(sunday + i))
  }, [year, month, day])

  return (
    <div className="relative flex flex-1 flex-col overflow-x-clip px-1.5 pt-2 pb-2 @min-[560px]/sheet:px-4 @min-[560px]/sheet:pb-4">
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.ol
          key={week[0]?.jdn}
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
          className="grid flex-1 @min-[560px]/sheet:auto-rows-[minmax(auto,1fr)]"
        >
          {week.map((d) => (
            <DayLine
              key={d.jdn}
              day={d}
              isToday={d.jdn === todayJdn}
              isSelected={d.jdn === selectedJdn}
              onSelect={onSelectDay}
            />
          ))}
        </motion.ol>
      </AnimatePresence>
    </div>
  )
}

interface DayLineProps {
  day: CalendarDayInfo
  isToday: boolean
  isSelected: boolean
  onSelect: (day: CalendarDayInfo) => void
}

function DayLine({ day, isToday, isSelected, onSelect }: DayLineProps) {
  const { t } = useI18n()
  const holidays = holidayNames(day, t)
  const observances = observanceNames(day, t)
  const signs = daySigns(day, t)
  const isRed = holidays.length > 0 || isWeekend(day.weekday)

  return (
    <li className="border-t border-rule py-[3px]">
      <button
        type="button"
        onClick={() => onSelect(day)}
        aria-label={dayAriaLabel(day, t)}
        aria-current={isToday ? "date" : undefined}
        aria-pressed={isSelected}
        className={cn(
          "grid h-full w-full grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-x-3 rounded-2xl px-2.5 py-1.5 text-left transition-colors duration-150",
          "@min-[560px]/sheet:grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,1.1fr)_auto] @min-[560px]/sheet:gap-x-5 @min-[560px]/sheet:px-4",
          isSelected ? "bg-selected" : "hover:bg-wash",
        )}
      >
        <span
          className={cn(
            "type-numeral text-center [--size:2.125rem] @min-[560px]/sheet:[--size:3rem]",
            isRed && "text-red",
          )}
        >
          {t.formatNumber(day.gregorian.day)}
        </span>

        <span className="min-w-0">
          <span
            className={cn("block text-label leading-[1.6]", isRed ? "text-red" : "text-ink-soft")}
          >
            {t.weekdays[day.weekday]}
          </span>
          <span className="block text-body font-medium leading-[1.6] @min-[560px]/sheet:text-lead">
            {lunarMonth(day, t)} {lunarDay(day, t)}
          </span>
        </span>

        <span className="order-1 col-start-2 col-end-4 min-w-0 text-label leading-[1.65] text-ink-soft empty:hidden @min-[560px]/sheet:order-none @min-[560px]/sheet:col-auto @min-[560px]/sheet:empty:block">
          {holidays.map((name) => (
            <span key={name} className="block font-medium text-red @min-[560px]/sheet:text-body">
              {name}
            </span>
          ))}
          {observances.map((name) => (
            <span key={name} className="block text-ink">
              {name}
            </span>
          ))}
          {signs.map((sign) => (
            <span
              key={sign.key}
              className={cn(
                "mr-4 inline-block whitespace-nowrap",
                sign.tone === "good" && "text-green",
                sign.tone === "bad" && "text-red",
              )}
            >
              {sign.label}
            </span>
          ))}
        </span>

        <MoonDisc
          phase={day.moonPhase}
          fortnightDay={day.fortnightDay}
          className="size-9 @min-[560px]/sheet:size-12"
        />
      </button>
    </li>
  )
}
