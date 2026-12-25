import { type ClassValue, clsx } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Our own type sizes, so `text-label text-ink` is read as a size and a colour, not two colours.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["note", "label", "body", "lead"] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
