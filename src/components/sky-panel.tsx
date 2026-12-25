import type { CalendarDayInfo } from "@/lib/burmese-calendar"
import {
  daySigns,
  gregorianDate,
  holidayNames,
  lunarDay,
  lunarMonth,
  observanceNames,
} from "@/lib/day-text"
import { useI18n } from "@/lib/i18n/context"
import { cn } from "@/lib/utils"
import { AnimatePresence, motion } from "framer-motion"
import { useRef } from "react"
import { SkyMoon } from "./moon"

const roll = {
  from: (d: number) => ({ y: `${d * 0.22}em`, opacity: 0, filter: "blur(6px)" }),
  rest: { y: 0, opacity: 1, filter: "blur(0px)" },
  to: (d: number) => ({ y: `${d * -0.22}em`, opacity: 0, filter: "blur(6px)" }),
}

/** 1 when the value last moved up, -1 when it moved down. */
function useDirection(value: number): number {
  const last = useRef({ value, direction: 1 })
  if (last.current.value !== value) {
    last.current = { value, direction: value > last.current.value ? 1 : -1 }
  }
  return last.current.direction
}

/** The selected day under its own moon. */
export function SkyPanel({ day }: { day: CalendarDayInfo }) {
  const { t, localeCode } = useI18n()
  const direction = useDirection(day.jdn)
  const holidays = holidayNames(day, t)
  const observances = observanceNames(day, t)
  const signs = daySigns(day, t)

  return (
    <section
      aria-live="polite"
      className={cn(
        "almanac-sky grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 px-5 pt-3 pb-6",
        "[--moon:clamp(4.75rem,23vw,7rem)] [--size:clamp(4.5rem,23vw,6.5rem)]",
        "max-[359px]:gap-x-3 max-[359px]:[--moon:4.25rem] max-[359px]:[--size:3.875rem]",
        "sm:gap-x-6 sm:px-6 sm:pt-0 sm:pb-3 sm:[--moon:clamp(8.5rem,22vw,14rem)] sm:[--size:clamp(7rem,17vw,11rem)]",
        "spread:grid-cols-[auto_minmax(0,1fr)] spread:content-start spread:px-7 spread:pt-[clamp(0.25rem,3vh,2.5rem)]",
        "spread:[--moon:clamp(7rem,min(20vw,24vh),19rem)] spread:[--size:clamp(5.5rem,min(10.5vw,17vh),9.5rem)]",
        "compact:pt-2 compact:[--moon:clamp(5.5rem,12vw,9rem)] compact:[--size:clamp(5rem,9vw,7rem)]",
        "short:px-5 short:pt-1 short:pb-1",
      )}
    >
      <div className="order-3 flex justify-center sm:pr-4 spread:order-none spread:col-span-2 spread:pr-0 spread:pb-[clamp(0.5rem,3vh,2.5rem)] compact:order-2 compact:col-span-1 compact:justify-end compact:pb-0">
        <SkyMoon
          phase={day.moonPhase}
          fortnightDay={day.fortnightDay}
          label={t.moonPhases[day.moonPhase] ?? day.moonPhaseName}
          className="w-(--moon)"
        />
      </div>

      <div className="relative order-1">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.p
            key={`${day.jdn}-${localeCode}`}
            custom={direction}
            variants={roll}
            initial="from"
            animate="rest"
            exit="to"
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="type-numeral -ml-[0.05em] font-extralight"
          >
            {t.formatNumber(day.gregorian.day)}
          </motion.p>
        </AnimatePresence>
      </div>

      <motion.div
        key={`${day.jdn}-${localeCode}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="order-2 min-w-0 compact:order-3 compact:col-span-2 compact:mt-3"
      >
        <h2 className="type-display text-[1.1875rem] text-balance max-[359px]:text-[1.0625rem] sm:text-[clamp(1.375rem,2.8vw,1.875rem)] spread:text-[clamp(1.25rem,1.7vw,1.625rem)] compact:text-[1.1875rem]">
          <span className="inline-block">{lunarMonth(day, t)}</span>{" "}
          <span className="inline-block">{lunarDay(day, t)}</span>
        </h2>
        <p className="text-label text-ink-soft">
          <span className="inline-block">
            {t.weekdays[day.weekday]}
            <span className="max-sm:hidden short:hidden">{t.listSeparator.trim()}</span>
          </span>{" "}
          <span className="inline-block max-sm:hidden short:hidden">{gregorianDate(day, t)}</span>
        </p>
        {holidays.length > 0 && (
          <p className="text-label font-semibold text-red">{holidays.join(t.listSeparator)}</p>
        )}
        {observances.length > 0 && (
          <p className="text-label">{observances.join(t.listSeparator)}</p>
        )}
      </motion.div>

      {signs.length > 0 && (
        <ul className="order-4 col-span-full mt-3 flex flex-wrap gap-x-4 text-label text-ink-soft sm:mt-0 spread:mt-3 compact:mt-1">
          {signs.map((sign) => (
            <li
              key={sign.key}
              className={cn(
                "whitespace-nowrap",
                sign.tone === "good" && "text-green",
                sign.tone === "bad" && "text-red",
              )}
            >
              {sign.label}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
