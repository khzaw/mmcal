import { AppBar } from "@/components/app-bar"
import { CalendarGrid } from "@/components/calendar-grid"
import { DayDetails } from "@/components/day-details"
import { SheetHeader } from "@/components/sheet-header"
import { SkyPanel } from "@/components/sky-panel"
import { ThemeProvider, useTheme } from "@/components/theme-toggle"
import { Segmented } from "@/components/ui/segmented"
import { WeekView } from "@/components/week-view"
import { type ViewMode, useCalendarState } from "@/hooks/use-calendar-state"
import { useKeyboardNav } from "@/hooks/use-keyboard-nav"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useSwipeNav } from "@/hooks/use-swipe-nav"
import { I18nProvider, useI18n } from "@/lib/i18n/context"
import { writeURLState } from "@/lib/url-state"
import { isSwipeNavigationEnabled } from "@/lib/view-interactions"
import { MotionConfig } from "framer-motion"
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react"

const YearView = lazy(() => import("@/components/year-view").then((m) => ({ default: m.YearView })))
const CommandPalette = lazy(() =>
  import("@/components/command-palette").then((m) => ({ default: m.CommandPalette })),
)

function CalendarApp() {
  const { state, dispatch, todayJdn, todayInfo } = useCalendarState()
  const { t, localeCode, setLocale } = useI18n()
  const { isDark, setTheme } = useTheme()
  const [searchOpen, setSearchOpen] = useState(false)
  const directionRef = useRef(0)

  const day = state.selectedDay ?? todayInfo
  const { gregorian } = day
  const showsSelected = gregorian.year === state.year && gregorian.month === state.month

  useEffect(() => {
    writeURLState({
      year: state.year,
      month: state.month,
      day: showsSelected && state.view !== "week" ? gregorian.day : state.day,
      view: state.view,
    })
  }, [state.year, state.month, state.day, state.view, showsSelected, gregorian.day])

  const handlePrev = useCallback(() => {
    directionRef.current = -1
    dispatch({ type: "PREV" })
  }, [dispatch])

  const handleNext = useCallback(() => {
    directionRef.current = 1
    dispatch({ type: "NEXT" })
  }, [dispatch])

  const handleToday = useCallback(() => {
    directionRef.current = 0
    dispatch({ type: "TODAY" })
  }, [dispatch])

  const handleView = useCallback(
    (view: ViewMode) => {
      // Open the week around the day being looked at, not the one last navigated to.
      if (view === "week" && showsSelected) dispatch({ type: "GO_TO_DATE", ...gregorian })
      dispatch({ type: "SET_VIEW", view })
    },
    [dispatch, showsSelected, gregorian],
  )

  const handlePrint = useCallback(() => window.print(), [])

  useKeyboardNav({
    onPrev: handlePrev,
    onNext: handleNext,
    onToday: handleToday,
    onSetView: handleView,
    onOpenCommandPalette: () => setSearchOpen(true),
    onEscape: () => setSearchOpen(false),
  })

  const isTouch = useMediaQuery("(pointer: coarse)")
  const swipeRef = useSwipeNav({
    onPrev: handlePrev,
    onNext: handleNext,
    axis: "x",
    enabled: isSwipeNavigationEnabled(state.view, isTouch),
  })

  const viewSwitch = (
    <Segmented
      label={t.ui.view ?? "View"}
      value={state.view}
      onChange={handleView}
      options={[
        { value: "month", label: t.ui.monthView ?? "Month" },
        { value: "week", label: t.ui.weekView ?? "Week" },
        { value: "year", label: t.ui.yearView ?? "Year" },
      ]}
    />
  )

  const viewProps = {
    year: state.year,
    selectedJdn: state.selectedJdn,
    todayJdn,
    onSelectDay: (next: typeof day) => dispatch({ type: "SELECT_DAY", day: next }),
  }

  return (
    <main className="almanac">
      <AppBar onSearch={() => setSearchOpen(true)} onPrint={handlePrint} viewSwitch={viewSwitch} />
      <SkyPanel day={day} />

      <div ref={swipeRef} className="almanac-sheet">
        <SheetHeader
          year={state.year}
          month={state.month}
          view={state.view}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
          atToday={day.jdn === todayJdn && showsSelected}
          onPick={(year, month) => {
            directionRef.current = Math.sign((year - state.year) * 12 + month - state.month)
            dispatch({ type: "SET_YEAR", year })
            dispatch({ type: "SET_MONTH", month })
          }}
          viewSwitch={viewSwitch}
        />
        {state.view === "month" && (
          <CalendarGrid {...viewProps} month={state.month} direction={directionRef.current} />
        )}
        {state.view === "week" && (
          <WeekView
            {...viewProps}
            month={state.month}
            day={state.day}
            direction={directionRef.current}
          />
        )}
        {state.view === "year" && (
          <Suspense fallback={null}>
            <YearView
              {...viewProps}
              onGoToMonth={(month) => {
                directionRef.current = 0
                dispatch({ type: "SET_MONTH", month })
                dispatch({ type: "SET_VIEW", view: "month" })
              }}
            />
          </Suspense>
        )}
      </div>

      <DayDetails day={day} />

      {searchOpen && (
        <Suspense fallback={null}>
          <CommandPalette
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onGoToDate={(y, m, d) => dispatch({ type: "GO_TO_DATE", year: y, month: m, day: d })}
            onSetView={handleView}
            onToday={handleToday}
            onToggleLocale={() => setLocale(localeCode === "mm" ? "en" : "mm")}
            onToggleTheme={() => setTheme(isDark ? "light" : "dark")}
            onPrint={handlePrint}
          />
        </Suspense>
      )}
    </main>
  )
}

export function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <MotionConfig reducedMotion="user">
          <CalendarApp />
        </MotionConfig>
      </I18nProvider>
    </ThemeProvider>
  )
}
