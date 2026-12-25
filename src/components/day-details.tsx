import { Button } from "@/components/ui/button"
import type { CalendarDayInfo } from "@/lib/burmese-calendar"
import { cal_mahabote, cal_nagahle, cal_nakhat, my2sy } from "@/lib/burmese-calendar"
import { useI18n } from "@/lib/i18n/context"
import type { ExplainKey } from "@/lib/i18n/types"
import { cn } from "@/lib/utils"
import { CircleHelp } from "lucide-react"
import { useState } from "react"
import { ShareDialog } from "./share-dialog"

/** Year reckonings and traditional readings for the selected day. */
export function DayDetails({ day }: { day: CalendarDayInfo }) {
  const { t } = useI18n()
  const [explained, setExplained] = useState(false)
  const { my, mm, myt } = day.myanmar

  const rows: Array<{ key: ExplainKey; value: string }> = [
    { key: "myanmarYear", value: t.formatNumber(my) },
    { key: "sasanaYear", value: t.formatNumber(my2sy(my)) },
    { key: "yearType", value: t.yearTypes[myt] ?? "" },
    { key: "mahabote", value: t.mahabote[cal_mahabote(my, day.weekday) % 7] ?? "" },
    { key: "nakhat", value: t.nakhat[cal_nakhat(my) % 3] ?? "" },
    { key: "nagahle", value: t.nagahle[cal_nagahle(mm) % 4] ?? "" },
  ]

  return (
    <section
      className={cn(
        "almanac-details flex flex-col px-5 pt-6 pb-6",
        "sm:px-6 sm:pt-0 sm:pb-3.5 spread:flex-col",
        !explained && "sm:flex-row sm:items-center sm:gap-6",
        "spread:items-stretch spread:gap-0",
        "spread:justify-end spread:px-7 spread:pb-2 compact:pt-3",
        "short:px-5",
      )}
    >
      <dl
        className={cn(
          "grid grid-cols-2 gap-x-6 spread:grid-cols-2 compact:gap-x-3",
          explained
            ? "sm:grid-cols-3"
            : "sm:flex-1 sm:grid-cols-[repeat(6,auto)] sm:justify-between sm:gap-x-4 spread:flex-none spread:justify-normal",
        )}
      >
        {rows.map(({ key, value }) => (
          <div
            key={key}
            className={cn(
              "border-t border-rule py-2",
              !explained && "sm:border-t-0 spread:border-t",
            )}
          >
            <dt className="text-note text-ink-soft">{t.ui[key]}</dt>
            <dd className="text-body font-medium leading-[1.6] compact:text-label compact:leading-[1.6]">
              {value}
            </dd>
            {explained && (
              <dd className="pt-0.5 pb-1 text-note leading-[1.6] text-ink-soft">
                {t.explain[key]}
              </dd>
            )}
          </div>
        ))}
      </dl>

      <div
        className={cn(
          "-ml-3 mt-1 flex items-center",
          !explained && "sm:-mr-3 sm:ml-0 sm:mt-0 spread:mr-0 spread:-ml-3 spread:mt-1",
        )}
      >
        <Button
          aria-expanded={explained}
          onClick={() => setExplained((v) => !v)}
          className="px-3 aria-expanded:bg-ink/8"
        >
          <CircleHelp strokeWidth={2} />
          <span className="tablet:sr-only short:sr-only">{t.ui.explain}</span>
        </Button>
        <ShareDialog day={day} />
      </div>
    </section>
  )
}
