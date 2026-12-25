import { Button } from "@/components/ui/button"
import type { ViewMode } from "@/hooks/use-calendar-state"
import { getGregorianMonthDays } from "@/lib/burmese-calendar"
import { lunarSpan } from "@/lib/day-text"
import { useI18n } from "@/lib/i18n/context"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { type ReactNode, useMemo } from "react"
import { MonthPicker } from "./month-picker"

interface SheetHeaderProps {
  year: number
  month: number
  view: ViewMode
  /** The calendar already shows today and today is selected */
  onToday: () => void
  atToday: boolean
  onPrev: () => void
  onNext: () => void
  onPick: (year: number, month: number) => void
  viewSwitch: ReactNode
}

export function SheetHeader({
  year,
  month,
  view,
  onToday,
  atToday,
  onPrev,
  onNext,
  onPick,
  viewSwitch,
}: SheetHeaderProps) {
  const { t } = useI18n()
  const span = useMemo(() => {
    const first = getGregorianMonthDays(year, view === "year" ? 1 : month)
    const last = view === "year" ? getGregorianMonthDays(year, 12) : first
    return lunarSpan([...first, ...last], t)
  }, [year, month, view, t])

  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 px-4 pt-3 short:px-3 short:pt-1.5 @min-[560px]/sheet:px-6 @min-[560px]/sheet:pt-4">
      <MonthPicker year={year} month={month} view={view} onPick={onPick} />

      <div
        data-print="hide"
        className="flex shrink-0 items-center gap-3 pt-0.5 short:pt-0 @min-[900px]/sheet:pt-2"
      >
        <div className="flex items-center">
          <Button size="icon" aria-label={t.ui.previous} onClick={onPrev} className="short:size-9">
            <ChevronLeft strokeWidth={2.25} />
          </Button>
          <Button
            onClick={onToday}
            aria-disabled={atToday}
            className={cn("px-2 short:h-9", atToday && "text-ink-soft")}
          >
            {t.ui.today}
          </Button>
          <Button size="icon" aria-label={t.ui.next} onClick={onNext} className="short:size-9">
            <ChevronRight strokeWidth={2.25} />
          </Button>
        </div>
        <div className="phone:hidden">{viewSwitch}</div>
      </div>

      <p className="col-span-full truncate text-note text-ink-soft @min-[560px]/sheet:text-label @min-[900px]/sheet:text-body">
        {span}
      </p>
    </header>
  )
}
