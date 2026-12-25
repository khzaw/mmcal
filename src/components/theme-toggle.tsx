import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react"

type Theme = "dark" | "light" | "system"

interface ThemeContextValue {
  theme: Theme
  /** What is on screen, with "system" resolved */
  isDark: boolean
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const DARK_QUERY = "(prefers-color-scheme: dark)"

function subscribeToSystem(onChange: () => void) {
  const query = window.matchMedia(DARK_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(
    () => (localStorage.getItem("mmcal-theme") as Theme) || "system",
  )
  const systemDark = useSyncExternalStore(
    subscribeToSystem,
    () => window.matchMedia(DARK_QUERY).matches,
  )
  const isDark = theme === "system" ? systemDark : theme === "dark"

  // The browser's own bars take the sky colour, so the page reads as one surface.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", isDark)
    const sky = getComputedStyle(root).getPropertyValue("--sky").trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", sky)
  }, [isDark])

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next)
    localStorage.setItem("mmcal-theme", next)
  }, [])

  const value = useMemo(() => ({ theme, isDark, setTheme }), [theme, isDark, setTheme])

  return <ThemeContext value={value}>{children}</ThemeContext>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider")
  return ctx
}
