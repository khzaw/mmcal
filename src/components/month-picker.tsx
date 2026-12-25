import { normalizeSearchInput } from "@/components/command-palette.utils"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { ViewMode } from "@/hooks/use-calendar-state"
import { useI18n } from "@/lib/i18n/context"
import { cn } from "@/lib/utils"
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"

const MIN_YEAR = 1900
const MAX_YEAR = 2200
const clampYear = (y: number) => Math.min(MAX_YEAR, Math.max(MIN_YEAR, y))

interface MonthPickerProps {
  year: number
  month: number
  view: ViewMode
  onPick: (year: number, month: number) => void
}

/** The sheet's title, which opens a year and month chooser. */
export function MonthPicker({ year, month, view, onPick }: MonthPickerProps) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [shownYear, setShownYear] = useState(year)
  const [draft, setDraft] = useState<string | null>(null)
  const title =
    view === "year"
      ? t.formatNumber(year)
      : `${t.gregorianMonths[month - 1]} ${t.formatNumber(year)}`

  const commitDraft = () => {
    const typed = Number(normalizeSearchInput(draft ?? ""))
    if (Number.isInteger(typed) && typed > 0) setShownYear(clampYear(typed))
    setDraft(null)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setShownYear(year)
        setDraft(null)
        setOpen(next)
      }}
    >
      <PopoverTrigger
        aria-label={`${title}. ${t.ui.pickMonth}`}
        className={cn(
          "group -mx-2 flex min-w-0 items-center justify-self-start gap-1 rounded-xl px-2 text-left transition-colors hover:bg-wash",
          "text-[1.625rem] max-[359px]:text-[1.375rem] short:text-[1.25rem] @min-[560px]/sheet:text-[2rem] @min-[900px]/sheet:text-[2.625rem]",
        )}
      >
        <h2 className="type-display whitespace-nowrap">
          {view !== "year" && `${t.gregorianMonths[month - 1]} `}
          <span className={cn(view !== "year" && "font-light text-ink-soft")}>
            {t.formatNumber(year)}
          </span>
        </h2>
        <ChevronDown
          strokeWidth={2.25}
          className="size-[0.6em] shrink-0 text-ink-soft transition-transform duration-200 group-data-[state=open]:rotate-180"
          data-print="hide"
        />
      </PopoverTrigger>

      <PopoverContent className="w-[min(22rem,calc(100vw-1.5rem))]">
        <div className="flex items-center justify-between">
          <Button
            size="icon"
            aria-label={t.ui.previous}
            disabled={shownYear <= MIN_YEAR}
            onClick={() => setShownYear((y) => clampYear(y - 1))}
          >
            <ChevronLeft strokeWidth={2} />
          </Button>
          <input
            aria-label={t.ui.year}
            inputMode="numeric"
            value={draft ?? t.formatNumber(shownYear)}
            onChange={(e) => setDraft(e.target.value)}
            onFocus={(e) => e.target.select()}
            onBlur={commitDraft}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitDraft()
            }}
            className="type-display w-32 rounded-xl bg-transparent text-center text-[1.5rem] hover:bg-wash"
          />
          <Button
            size="icon"
            aria-label={t.ui.next}
            disabled={shownYear >= MAX_YEAR}
            onClick={() => setShownYear((y) => clampYear(y + 1))}
          >
            <ChevronRight strokeWidth={2} />
          </Button>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-1">
          {t.gregorianMonths.map((name, i) => {
            const isCurrent = shownYear === year && i + 1 === month
            return (
              <button
                key={name}
                type="button"
                aria-current={isCurrent || undefined}
                onClick={() => {
                  onPick(shownYear, i + 1)
                  setOpen(false)
                }}
                className="h-12 rounded-2xl text-body font-medium transition-colors hover:bg-wash aria-[current]:bg-ink aria-[current]:font-semibold aria-[current]:text-sheet"
              >
                {name}
              </button>
            )
          })}
        </div>
      </PopoverContent>
    </Popover>
  )
}
