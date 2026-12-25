import { moonAge, moonIllumination, moonPath, nearestAge } from "@/lib/moon"
import { describe, expect, it } from "vitest"

describe("moonAge", () => {
  it("places the four phases around the cycle", () => {
    expect(moonAge(3, 15)).toBe(0)
    expect(moonAge(1, 15)).toBe(0.5)
    expect(moonAge(0, 7)).toBeGreaterThan(0.2)
    expect(moonAge(0, 7)).toBeLessThan(0.25)
    expect(moonAge(2, 8)).toBeGreaterThan(0.75)
  })

  it("lights more of the disc every waxing day and less every waning day", () => {
    for (let d = 2; d <= 14; d++) {
      expect(moonIllumination(moonAge(0, d))).toBeGreaterThan(moonIllumination(moonAge(0, d - 1)))
      expect(moonIllumination(moonAge(2, d))).toBeLessThan(moonIllumination(moonAge(2, d - 1)))
    }
  })
})

describe("nearestAge", () => {
  it("crosses new moon instead of rewinding the whole cycle", () => {
    expect(nearestAge(0.97, 1 / 30)).toBeCloseTo(1 + 1 / 30)
    expect(nearestAge(0.03, 29 / 30)).toBeCloseTo(-1 / 30)
    expect(nearestAge(0.4, 0.5)).toBe(0.5)
  })
})

describe("moonPath", () => {
  const sweeps = (age: number) => [...moonPath(age).matchAll(/ 0 0 ([01]) /g)].map((m) => m[1])

  it("lights the right limb while waxing and the left while waning", () => {
    expect(sweeps(0.1)[0]).toBe("1")
    expect(sweeps(0.4)[0]).toBe("1")
    expect(sweeps(0.6)[0]).toBe("0")
    expect(sweeps(0.9)[0]).toBe("0")
  })

  it("bends the terminator towards the lit side only for a crescent", () => {
    expect(sweeps(0.1)).toEqual(["1", "0"])
    expect(sweeps(0.4)).toEqual(["1", "1"])
    expect(sweeps(0.6)).toEqual(["0", "0"])
    expect(sweeps(0.9)).toEqual(["0", "1"])
  })
})
