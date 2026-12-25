import { cn } from "@/lib/utils"

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: ReadonlyArray<{ value: T; label: string }>
  onChange: (value: T) => void
  className?: string
}

/** One choice out of a few, all visible. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedProps<T>) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset brings a legend and form semantics this is not
    <div
      role="group"
      aria-label={label}
      className={cn("flex rounded-full bg-ink/8 p-1", className)}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex h-8 min-w-10 items-center justify-center rounded-full px-3 short:min-w-8 short:px-2 text-label font-medium leading-none",
            "text-ink-soft transition-colors duration-150 hover:text-ink",
            "aria-pressed:bg-ink aria-pressed:text-sheet",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
