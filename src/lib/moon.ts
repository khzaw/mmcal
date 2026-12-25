/**
 * Position in the lunar cycle, 0 to 1: 0 is new, 0.25 first quarter, 0.5 full, 0.75 last quarter.
 * `phase` is 0 waxing, 1 full, 2 waning, 3 new. `fortnightDay` is 1 to 15 within its half.
 */
export function moonAge(phase: number, fortnightDay: number): number {
  if (phase === 1) return 0.5
  if (phase === 3) return 0
  return phase === 0 ? fortnightDay / 30 : 0.5 + fortnightDay / 30
}

/** Share of the disc that is lit, 0 to 1. */
export function moonIllumination(age: number): number {
  return (1 - Math.cos(2 * Math.PI * age)) / 2
}

/** The equivalent of `target` closest to `current`, so the moon never turns the long way round. */
export function nearestAge(current: number, target: number): number {
  return target + Math.round(current - target)
}

/**
 * SVG path of the lit part of the disc, as seen from Myanmar (waxing light on the right).
 * One half of the outline is the limb, the other is the terminator, a half-ellipse.
 */
export function moonPath(age: number, r = 50, cx = 50, cy = 50): string {
  const a = ((age % 1) + 1) % 1
  const k = Math.cos(2 * Math.PI * a)
  const rx = (Math.abs(k) * r).toFixed(3)
  const waxing = a < 0.5
  const gibbous = k < 0
  const limb = waxing ? 1 : 0
  const terminator = waxing === gibbous ? 1 : 0
  return `M${cx} ${cy - r}A${r} ${r} 0 0 ${limb} ${cx} ${cy + r}A${rx} ${r} 0 0 ${terminator} ${cx} ${cy - r}Z`
}
