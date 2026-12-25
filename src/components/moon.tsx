import moonSurface from "@/assets/moon.webp"
import { moonAge, moonIllumination, moonPath, nearestAge } from "@/lib/moon"
import { cn } from "@/lib/utils"
import {
  type MotionValue,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion"
import { type CSSProperties, useEffect, useId, useRef } from "react"

interface MoonProps {
  phase: number
  fortnightDay: number
  className?: string
}

/** A small printed moon, in the ink of whatever it sits on. */
export function MoonGlyph({ phase, fortnightDay, className }: MoonProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={cn("shrink-0", className)}>
      <circle cx="50" cy="50" r="46" fill="var(--moon-dark)" />
      {phase !== 3 && (
        <path d={moonPath(moonAge(phase, fortnightDay), 46)} fill="var(--moon-lit)" />
      )}
      <circle cx="50" cy="50" r="46" fill="none" stroke="var(--moon-line)" strokeWidth="6" />
    </svg>
  )
}

/** The real moon at a glance, for rows with room for it. Still: seven of these sit side by side. */
export function MoonDisc({ phase, fortnightDay, className }: MoonProps) {
  const id = useId()
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={cn("shrink-0", className)}>
      <MoonFace id={id} lit={moonPath(moonAge(phase, fortnightDay), LIT_RADIUS)} />
    </svg>
  )
}

/** The outline is drawn past the limb, so the blur softens only the terminator. */
const LIT_RADIUS = 53

function MoonFace({
  id,
  lit,
  tilt,
}: {
  id: string
  lit: string | MotionValue<string>
  tilt?: MotionValue<number>
}) {
  const surface = (
    <motion.g style={{ rotate: tilt, transformOrigin: "50px 50px" }}>
      <image href={moonSurface} width="100" height="100" />
    </motion.g>
  )
  return (
    <>
      <defs>
        <clipPath id={`${id}-disc`}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <mask id={`${id}-lit`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
          <motion.path d={lit} fill="#fff" filter={`url(#${id}-soft)`} />
        </mask>
      </defs>
      <g clipPath={`url(#${id}-disc)`}>
        <circle cx="50" cy="50" r="50" fill="#0a0a0a" />
        <g opacity="0.13">{surface}</g>
        <g mask={`url(#${id}-lit)`}>{surface}</g>
      </g>
    </>
  )
}

/**
 * x and y in moon diameters from its top left. `at` is how dark the night must be to show it.
 * Those left of the moon only show where no text stands beside it.
 */
const STARS = [
  { x: -0.34, y: 0.12, r: 1.5, at: 0 },
  { x: 1.22, y: 0.02, r: 1, at: 0 },
  { x: 1.3, y: 0.74, r: 1.5, at: 0.1 },
  { x: -0.2, y: 0.88, r: 1, at: 0.2 },
  { x: 0.02, y: -0.06, r: 1, at: 0.35 },
  { x: 1.12, y: 0.4, r: 1, at: 0.5 },
  { x: -0.12, y: 0.46, r: 1, at: 0.6 },
  { x: 0.94, y: 1.02, r: 1.5, at: 0.7 },
  { x: 0.7, y: -0.1, r: 1, at: 0.8 },
  { x: 0.3, y: 1.08, r: 1, at: 0.9 },
]

/**
 * The moon of the selected day. It waxes in from new when the page opens, and picking another date
 * turns it there by the short way round. At rest it drifts, its halo breathing with as much light
 * as the phase gives; the darker the moon, the more stars come through.
 */
export function SkyMoon({ phase, fortnightDay, className, label }: MoonProps & { label: string }) {
  const id = useId()
  const still = useReducedMotion()
  const target = moonAge(phase, fortnightDay)
  const age = useMotionValue(still ? target : 0)
  const hasRisen = useRef(false)

  const lit = useTransform(age, (a) => moonPath(a, LIT_RADIUS))
  const glow = useTransform(age, moonIllumination)
  const tilt = useTransform(age, (a) => Math.sin(2 * Math.PI * a) * 7)
  const darkness = 1 - moonIllumination(target)

  useEffect(() => {
    const next = nearestAge(age.get(), target)
    if (still) {
      age.jump(next)
      return
    }
    const controls = hasRisen.current
      ? animate(age, next, { type: "spring", stiffness: 60, damping: 17, mass: 0.9 })
      : animate(age, target, { duration: 1.8, ease: [0.22, 1, 0.36, 1] })
    hasRisen.current = true
    return () => controls.stop()
  }, [age, target, still])

  return (
    <div
      role="img"
      aria-label={label}
      className={cn("pointer-events-none relative aspect-square shrink-0", className)}
    >
      {STARS.map((star, i) => (
        <span
          key={`${star.x},${star.y}`}
          className={cn(
            "absolute transition-opacity duration-700",
            star.x < 0 && "phone:hidden tablet:hidden compact:hidden",
          )}
          style={{
            left: `${star.x * 100}%`,
            top: `${star.y * 100}%`,
            opacity: darkness >= star.at ? 1 : 0,
          }}
        >
          <span
            className="moon-star block rounded-full bg-white"
            style={
              { width: star.r * 2, height: star.r * 2, "--delay": `${i * -0.9}s` } as CSSProperties
            }
          />
        </span>
      ))}

      <div className="moon-drift size-full">
        <motion.div className="absolute inset-0" style={{ opacity: glow }}>
          <div className="moon-halo absolute -inset-[45%] rounded-full" />
        </motion.div>
        <svg viewBox="0 0 100 100" aria-hidden="true" className="relative size-full">
          <MoonFace id={id} lit={lit} tilt={tilt} />
        </svg>
      </div>
    </div>
  )
}
