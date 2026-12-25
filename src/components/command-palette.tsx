import { normalizeSearchInput, tryParseDate } from "@/components/command-palette.utils"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import type { ViewMode } from "@/hooks/use-calendar-state"
import { useI18n } from "@/lib/i18n/context"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"
import { Command } from "cmdk"
import {
  CalendarDays,
  CalendarRange,
  Contrast,
  Grid3x3,
  Languages,
  Printer,
  Search,
} from "lucide-react"
import { type ReactNode, useState } from "react"

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  onGoToDate: (year: number, month: number, day: number) => void
  onSetView: (view: ViewMode) => void
  onToday: () => void
  onToggleLocale: () => void
  onToggleTheme: () => void
  onPrint: () => void
}

export function CommandPalette({
  open,
  onClose,
  onGoToDate,
  onSetView,
  onToday,
  onToggleLocale,
  onToggleTheme,
  onPrint,
}: CommandPaletteProps) {
  const { t, localeCode } = useI18n()
  const [search, setSearch] = useState("")
  const normalized = normalizeSearchInput(search)
  const date = tryParseDate(normalized)
  const hint = localeCode === "mm" ? "ဥပမာ: ယနေ့၊ လ၊ ၂၀၂၆-၃-၄" : "Examples: today, month, 2026-03-04"

  const run = (action: () => void) => () => {
    onClose()
    action()
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="top-[max(0.75rem,12dvh)] max-w-md translate-y-0 gap-0 overflow-hidden p-0">
        <VisuallyHidden>
          <DialogTitle>{t.ui.goToDate}</DialogTitle>
          <DialogDescription>{hint}</DialogDescription>
        </VisuallyHidden>
        <Command loop>
          <div className="flex items-center gap-3 border-b border-rule px-4">
            <Search strokeWidth={2} className="size-5 shrink-0 text-ink-soft" />
            <Command.Input
              value={search}
              onValueChange={setSearch}
              placeholder={hint}
              className="h-14 w-full bg-transparent text-body outline-none placeholder:text-ink-soft"
            />
          </div>
          <Command.List className="max-h-[min(24rem,60dvh)] overflow-y-auto overscroll-contain p-2">
            <Command.Empty className="py-8 text-center text-label text-ink-soft">
              {t.ui.noResults}
            </Command.Empty>

            {date && (
              <PaletteGroup heading={t.ui.goToDate}>
                <PaletteItem
                  value={`date:${date.year}-${date.month}-${date.day}`}
                  keywords={[search, normalized]}
                  icon={<CalendarDays strokeWidth={2} />}
                  onSelect={run(() => onGoToDate(date.year, date.month, date.day))}
                >
                  {t.formatDate(
                    t.gregorianMonths[date.month - 1] ?? "",
                    t.formatNumber(date.day),
                    t.formatNumber(date.year),
                  )}
                </PaletteItem>
              </PaletteGroup>
            )}

            <PaletteGroup heading={t.ui.views}>
              <PaletteItem
                value="today"
                keywords={[t.ui.today ?? "", "now"]}
                icon={<CalendarDays strokeWidth={2} />}
                onSelect={run(onToday)}
              >
                {t.ui.today}
              </PaletteItem>
              {(["month", "week", "year"] as const).map((view) => (
                <PaletteItem
                  key={view}
                  value={view}
                  keywords={[t.ui[`${view}View`] ?? ""]}
                  icon={
                    view === "week" ? (
                      <CalendarRange strokeWidth={2} />
                    ) : (
                      <Grid3x3 strokeWidth={2} />
                    )
                  }
                  onSelect={run(() => onSetView(view))}
                >
                  {t.ui[`${view}View`]}
                </PaletteItem>
              ))}
            </PaletteGroup>

            <PaletteGroup heading={t.ui.actions}>
              <PaletteItem
                value="language"
                keywords={["switch language", "english", "myanmar", "burmese", "မြန်မာ"]}
                icon={<Languages strokeWidth={2} />}
                onSelect={run(onToggleLocale)}
              >
                <span lang={localeCode === "mm" ? "en" : "my"}>
                  {localeCode === "mm" ? "Switch to English" : "မြန်မာသို့ ပြောင်းမည်"}
                </span>
              </PaletteItem>
              <PaletteItem
                value="theme"
                keywords={[t.ui.lightTheme ?? "", t.ui.darkTheme ?? "", "light", "dark"]}
                icon={<Contrast strokeWidth={2} />}
                onSelect={run(onToggleTheme)}
              >
                {document.documentElement.classList.contains("dark")
                  ? t.ui.lightTheme
                  : t.ui.darkTheme}
              </PaletteItem>
              <PaletteItem
                value="print"
                keywords={[t.ui.print ?? ""]}
                icon={<Printer strokeWidth={2} />}
                onSelect={run(() => setTimeout(onPrint, 250))}
              >
                {t.ui.print}
              </PaletteItem>
            </PaletteGroup>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

function PaletteGroup({ heading, children }: { heading: string | undefined; children: ReactNode }) {
  return (
    <Command.Group
      heading={heading}
      className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-note [&_[cmdk-group-heading]]:text-ink-soft"
    >
      {children}
    </Command.Group>
  )
}

function PaletteItem({
  icon,
  children,
  ...props
}: { icon: ReactNode; children: ReactNode } & Omit<
  React.ComponentProps<typeof Command.Item>,
  "children"
>) {
  return (
    <Command.Item
      className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-body data-[selected=true]:bg-wash [&_svg]:size-[1.125rem] [&_svg]:shrink-0 [&_svg]:text-ink-soft"
      {...props}
    >
      {icon}
      {children}
    </Command.Item>
  )
}
