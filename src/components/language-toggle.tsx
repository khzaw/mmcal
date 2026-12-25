import { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n/context"

/** Offers the other language, written in that language. */
export function LanguageToggle() {
  const { t, localeCode, setLocale } = useI18n()
  const next = localeCode === "mm" ? "en" : "mm"

  return (
    <Button
      lang={next === "mm" ? "my" : "en"}
      aria-label={t.ui.switchLang}
      onClick={() => setLocale(next)}
      className="h-10 px-3 phone:px-2.5"
    >
      {next === "en" ? "EN" : "မြန်မာ"}
    </Button>
  )
}
