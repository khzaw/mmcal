import { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n/context"
import { Moon, Printer, Search, Sun } from "lucide-react"
import type { ReactNode } from "react"
import { LanguageToggle } from "./language-toggle"
import { useTheme } from "./theme-toggle"

interface AppBarProps {
  onSearch: () => void
  onPrint: () => void
  /** Takes the title's place on phones */
  viewSwitch: ReactNode
}

export function AppBar({ onSearch, onPrint, viewSwitch }: AppBarProps) {
  const { t } = useI18n()
  const { isDark, setTheme } = useTheme()

  return (
    <header className="almanac-bar flex h-14 items-center justify-between gap-2 pr-2 pl-4 short:h-12 short:pl-2 spread:pl-7 short:spread:pl-2">
      <h1 className="type-display truncate text-lead phone:sr-only">{t.ui.appTitle}</h1>
      <div className="hidden phone:block">{viewSwitch}</div>

      <div className="flex items-center">
        <Button size="icon" aria-label={t.ui.search} onClick={onSearch} className="short:size-9">
          <Search strokeWidth={2} />
        </Button>
        <Button
          size="icon"
          aria-label={t.ui.print}
          onClick={onPrint}
          className="phone:hidden compact:hidden"
        >
          <Printer strokeWidth={2} />
        </Button>
        <LanguageToggle />
        <Button
          size="icon"
          aria-label={isDark ? t.ui.lightTheme : t.ui.darkTheme}
          onClick={() => setTheme(isDark ? "light" : "dark")}
          className="short:size-9"
        >
          {isDark ? <Sun strokeWidth={2} /> : <Moon strokeWidth={2} />}
        </Button>
      </div>
    </header>
  )
}
