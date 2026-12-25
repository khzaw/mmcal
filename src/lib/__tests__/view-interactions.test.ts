import { describe, expect, it } from "vitest"

import { isSwipeNavigationEnabled } from "@/lib/view-interactions"

describe("view interaction rules", () => {
  it("swipes between months and weeks on touch screens only", () => {
    expect(isSwipeNavigationEnabled("month", true)).toBe(true)
    expect(isSwipeNavigationEnabled("week", true)).toBe(true)
    expect(isSwipeNavigationEnabled("year", true)).toBe(false)
    expect(isSwipeNavigationEnabled("month", false)).toBe(false)
    expect(isSwipeNavigationEnabled("week", false)).toBe(false)
  })
})
