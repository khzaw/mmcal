import type { CalendarDayInfo } from "@/lib/burmese-calendar"
import { getGregorianMonthDays } from "@/lib/burmese-calendar"
import { dayAriaLabel } from "@/lib/day-text"
import { useI18n } from "@/lib/i18n/context"
import { cn } from "@/lib/utils"
import { useMemo, useState } from "react"
import { SUNDAY_FIRST, isWeekend, sundayColumn } from "./calendar-grid"
import { MoonGlyph } from "./moon"
import { Segmented } from "./ui/segmented"

interface YearViewProps {
  year: number
  selectedJdn: number | null
  todayJdn: number
  onSelectDay: (day: CalendarDayInfo) => void
  onGoToMonth: (month: number) => void
}

type YearLayout = "months" | "moons"

export function YearView(props: YearViewProps) {
  const { t } = useI18n()
  const [layout, setLayout] = useState<YearLayout>("months")
  const months = useMemo(
    () => Array.from({ length: 12 }, (_, i) => getGregorianMonthDays(props.year, i + 1)),
    [props.year],
  )

  return (
    <div className="flex flex-1 flex-col px-4 pt-3 pb-4 @min-[560px]/sheet:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-3">
        <div data-print="hide">
          <Segmented
            label={t.ui.view ?? "View"}
            value={layout}
            onChange={setLayout}
            options={[
              { value: "months", label: t.ui.yearMonths ?? "Months" },
              { value: "moons", label: t.ui.yearMoons ?? "Moons" },
            ]}
          />
        </div>
        <p className="flex items-center gap-1.5 text-note text-ink-soft">
          <MoonGlyph phase={1} fortnightDay={15} className="size-3" />
          <span className="mr-3">{t.moonPhases[1]}</span>
          <MoonGlyph phase={3} fortnightDay={15} className="size-3" />
          {t.moonPhases[3]}
        </p>
      </div>
      {layout === "months" ? (
        <YearMonths {...props} months={months} />
      ) : (
        <YearMoons {...props} months={months} />
      )}
    </div>
  )
}

interface LayoutProps extends YearViewProps {
  months: CalendarDayInfo[][]
}

/** Twelve small sheets. Full and new moons sit behind their dates. */
function YearMonths({ months, selectedJdn, todayJdn, onSelectDay, onGoToMonth }: LayoutProps) {
  const { t } = useI18n()

  return (
    <div className="grid flex-1 grid-cols-2 gap-x-5 gap-y-5 @min-[560px]/sheet:grid-cols-3 @min-[560px]/sheet:gap-x-8 @min-[960px]/sheet:grid-cols-4">
      {months.map((days, i) => {
        const lead = sundayColumn(days[0]?.weekday ?? 1)
        return (
          <section key={t.gregorianMonths[i]} className="flex flex-col">
            <h3>
              <button
                type="button"
                onClick={() => onGoToMonth(i + 1)}
                className="type-display -mx-2 rounded-lg px-2 text-[1.0625rem] hover:bg-wash @min-[560px]/sheet:text-[1.25rem]"
              >
                {t.gregorianMonths[i]}
              </button>
            </h3>
            <div className="grid flex-1 auto-rows-[minmax(1.5rem,1fr)] grid-cols-7 content-start text-center @min-[560px]/sheet:auto-rows-[minmax(1.375rem,1fr)]">
              {SUNDAY_FIRST.map((wd) => (
                <span
                  key={wd}
                  aria-hidden="true"
                  className={cn(
                    "self-center overflow-visible text-[0.625rem] leading-none whitespace-nowrap @min-[560px]/sheet:text-[0.6875rem]",
                    isWeekend(wd) ? "text-red" : "text-ink-soft",
                  )}
                >
                  {t.weekdaysShort[wd]}
                </span>
              ))}
              {days.map((day, d) => (
                <YearDay
                  key={day.jdn}
                  day={day}
                  column={d === 0 ? lead + 1 : undefined}
                  isToday={day.jdn === todayJdn}
                  isSelected={day.jdn === selectedJdn}
                  onSelect={onSelectDay}
                  onOpen={() => onGoToMonth(i + 1)}
                />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function YearDay({
  day,
  column,
  isToday,
  isSelected,
  onSelect,
  onOpen,
}: {
  day: CalendarDayInfo
  column: number | undefined
  isToday: boolean
  isSelected: boolean
  onSelect: (day: CalendarDayInfo) => void
  onOpen: () => void
}) {
  const { t, localeCode } = useI18n()
  const isFull = day.moonPhase === 1
  const isNew = day.moonPhase === 3
  const isRed = day.holidays.length > 0 || isWeekend(day.weekday)

  return (
    <button
      type="button"
      onClick={() => onSelect(day)}
      onDoubleClick={onOpen}
      aria-label={dayAriaLabel(day, t)}
      aria-current={isToday ? "date" : undefined}
      aria-pressed={isSelected}
      style={column ? { gridColumnStart: column } : undefined}
      className={cn(
        "relative flex items-center justify-center rounded-md text-[0.75rem] leading-none @min-[560px]/sheet:text-[0.8125rem]",
        "hover:bg-wash focus-visible:outline-offset-0",
        isRed && "text-red",
        day.holidays.length > 0 && "font-medium",
        isSelected && "bg-selected hover:bg-selected",
        isToday && "bg-ink text-sheet hover:bg-ink",
      )}
    >
      {(isFull || isNew) && (
        <span
          className={cn(
            "absolute top-1/2 left-1/2 size-[1.375rem] -translate-1/2 rounded-full",
            isFull
              ? "border-[1.5px] border-(--moon-line) bg-(--moon-lit)"
              : "border border-(--moon-line) bg-(--moon-dark)",
          )}
        />
      )}
      <span
        className={cn(
          "relative",
          // Burmese numerals hang below the line; lift them to the middle of the disc.
          localeCode === "mm" && "-translate-y-[0.06em]",
          isFull && "font-medium text-(--moon-dark)",
          isFull && isRed && "text-red dark:text-(--moon-dark)",
          isNew && "font-medium text-(--moon-lit)",
        )}
      >
        {t.formatNumber(day.gregorian.day)}
      </span>
    </button>
  )
}

/**
 * The year as moons: one line per lunar rhythm, a column per month on narrow sheets and a row per
 * month on wide ones. Public holidays are ringed in red.
 */
function YearMoons({ months, selectedJdn, todayJdn, onSelectDay, onGoToMonth }: LayoutProps) {
  const { t } = useI18n()

  return (
    <div className="flex flex-1 gap-1 @min-[700px]/sheet:flex-col @min-[700px]/sheet:gap-0">
      {months.map((days, i) => (
        <section
          key={t.gregorianMonths[i]}
          style={{ animationDelay: `${i * 35}ms` }}
          className="flex min-w-0 flex-1 animate-in flex-col fade-in-0 fill-mode-both duration-500 @min-[700px]/sheet:flex-row @min-[700px]/sheet:items-center @min-[700px]/sheet:border-t @min-[700px]/sheet:border-rule"
        >
          <h3 className="shrink-0 @min-[700px]/sheet:w-28">
            <button
              type="button"
              onClick={() => onGoToMonth(i + 1)}
              aria-label={t.gregorianMonths[i]}
              className="w-full rounded-lg text-center text-label font-medium hover:bg-wash @min-[700px]/sheet:text-left"
            >
              <span className="@min-[700px]/sheet:hidden">{t.formatNumber(i + 1)}</span>
              <span className="type-display hidden text-lead @min-[700px]/sheet:inline">
                {t.gregorianMonths[i]}
              </span>
            </button>
          </h3>
          <div className="grid grid-cols-1 @min-[700px]/sheet:flex-1 @min-[700px]/sheet:grid-cols-[repeat(31,minmax(0,1fr))]">
            {days.map((day) => {
              const isHoliday = day.holidays.length > 0
              return (
                <button
                  key={day.jdn}
                  type="button"
                  onClick={() => onSelectDay(day)}
                  onDoubleClick={() => onGoToMonth(i + 1)}
                  title={dayAriaLabel(day, t)}
                  aria-label={dayAriaLabel(day, t)}
                  aria-current={day.jdn === todayJdn ? "date" : undefined}
                  aria-pressed={day.jdn === selectedJdn}
                  className={cn(
                    "flex h-6 items-center justify-center rounded-md hover:bg-wash focus-visible:outline-offset-0 @min-[700px]/sheet:aspect-square @min-[700px]/sheet:h-auto",
                    day.jdn === selectedJdn && "bg-selected",
                    day.jdn === todayJdn && "bg-selected ring-2 ring-ink",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-5 items-center justify-center rounded-full @min-[700px]/sheet:size-[85%]",
                      isHoliday && "ring-2 ring-red",
                    )}
                  >
                    <MoonGlyph
                      phase={day.moonPhase}
                      fortnightDay={day.fortnightDay}
                      className="size-full"
                    />
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
