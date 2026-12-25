import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { CalendarDayInfo } from "@/lib/burmese-calendar"
import { useI18n } from "@/lib/i18n/context"
import {
  type ShareAssets,
  buildShareCardSvg,
  buildShareText,
  downloadShareCardPng,
  getShareFilename,
  loadShareAssets,
} from "@/lib/share-card"
import { Check, Copy, Download, Share2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

export function ShareDialog({ day }: { day: CalendarDayInfo }) {
  const { t, localeCode } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="px-3">
          <Share2 strokeWidth={2} />
          <span className="tablet:sr-only short:sr-only">{t.ui.share}</span>
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={t.ui.close ?? "Close"} className="sm:max-w-2xl">
        <DialogTitle>{t.ui.shareCard}</DialogTitle>
        <DialogDescription>{t.ui.shareDescription}</DialogDescription>
        {open && <ShareCard key={localeCode} day={day} />}
      </DialogContent>
    </Dialog>
  )
}

function ShareCard({ day }: { day: CalendarDayInfo }) {
  const { t, localeCode } = useI18n()
  const [assets, setAssets] = useState<ShareAssets | null>(null)
  const [isDownloading, setIsDownloading] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadShareAssets(localeCode)
      .catch(() => ({ fontCss: "", moon: "" }))
      .then((loaded) => {
        if (!cancelled) setAssets(loaded)
      })
    return () => {
      cancelled = true
    }
  }, [localeCode])

  const svg = useMemo(
    () => assets && buildShareCardSvg(day, t, localeCode, assets),
    [day, t, localeCode, assets],
  )
  const text = useMemo(() => buildShareText(day, t), [day, t])
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function"

  const download = async () => {
    if (!svg) return
    setIsDownloading(true)
    try {
      await downloadShareCardPng(svg, getShareFilename(day))
    } catch {
      // The preview above can still be saved by hand.
    } finally {
      setIsDownloading(false)
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard access was refused; the text stays on screen to select.
    }
  }

  const share = async () => {
    try {
      await navigator.share({ title: t.ui.appTitle, text })
    } catch {
      // Dismissed by the person sharing.
    }
  }

  return (
    <>
      <div className="aspect-[1200/630] overflow-hidden rounded-2xl bg-[#0a0a0a]">
        {svg && (
          <img
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
            alt={text}
            className="size-full"
          />
        )}
      </div>
      <p className="text-label whitespace-pre-line text-ink-soft">{text}</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="solid" onClick={download} disabled={!svg || isDownloading}>
          <Download strokeWidth={2} />
          {t.ui.downloadImage}
        </Button>
        <Button variant="soft" onClick={copy}>
          {copied ? <Check strokeWidth={2} /> : <Copy strokeWidth={2} />}
          {copied ? t.ui.copied : t.ui.copyText}
        </Button>
        {canShare && (
          <Button variant="soft" onClick={share}>
            <Share2 strokeWidth={2} />
            {t.ui.share}
          </Button>
        )}
      </div>
    </>
  )
}
