import type { ViewMode } from "@/hooks/use-calendar-state"

/** The year scrolls a long way on a phone, where a stray sideways swipe would lose your place. */
export function isSwipeNavigationEnabled(view: ViewMode, isTouch: boolean): boolean {
  return isTouch && view !== "year"
}
