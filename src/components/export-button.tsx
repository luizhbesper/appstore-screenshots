import { useCallback, useState } from "react"
import JSZip from "jszip"
import { saveAs } from "file-saver"
import { Download, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import type { Preset, ScreenImage } from "@/types"
import { PRESETS } from "@/data/presets"

interface ExportButtonProps {
  images: ScreenImage[]
}

function getBaseName(filename: string): string {
  return filename.replace(/\.[^.]+$/, "")
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.src = url
  })
}

function cropToCanvas(
  img: HTMLImageElement,
  crop: { x: number; y: number; width: number; height: number },
  targetWidth: number,
  targetHeight: number,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = targetWidth
  canvas.height = targetHeight

  const ctx = canvas.getContext("2d")!
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"

  ctx.drawImage(
    img,
    (crop.x / 100) * img.naturalWidth,
    (crop.y / 100) * img.naturalHeight,
    (crop.width / 100) * img.naturalWidth,
    (crop.height / 100) * img.naturalHeight,
    0,
    0,
    targetWidth,
    targetHeight,
  )

  return canvas
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error("Failed to create blob"))
    }, "image/png")
  })
}

function getExportablePresets(screen: ScreenImage): Preset[] {
  return PRESETS.filter(
    (p) => screen.cropDataMap[p.id]?.enabled && screen.cropDataMap[p.id]?.crop,
  )
}

interface ExportSummary {
  screens: { name: string; presets: string[] }[]
  totalFiles: number
}

function buildSummary(images: ScreenImage[]): ExportSummary {
  const screens = images
    .map((screen) => ({
      name: getBaseName(screen.file.name),
      presets: getExportablePresets(screen).map(
        (p) => `${p.name} (${p.width}x${p.height})`,
      ),
    }))
    .filter((s) => s.presets.length > 0)

  return {
    screens,
    totalFiles: screens.reduce((sum, s) => sum + s.presets.length, 0),
  }
}

export function ExportButton({ images }: ExportButtonProps) {
  const [exporting, setExporting] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const summary = buildSummary(images)

  const handleExport = useCallback(async () => {
    setShowConfirm(false)
    if (images.length === 0 || summary.totalFiles === 0) return

    setExporting(true)

    try {
      const zip = new JSZip()

      for (const screen of images) {
        const img = await loadImage(screen.url)
        const baseName = getBaseName(screen.file.name)
        const folder = zip.folder(baseName)!

        for (const preset of getExportablePresets(screen)) {
          const crop = screen.cropDataMap[preset.id].crop!
          const canvas = cropToCanvas(img, crop, preset.width, preset.height)
          const blob = await canvasToBlob(canvas)
          folder.file(`${baseName}_${preset.suffix}.png`, blob)
        }
      }

      const content = await zip.generateAsync({ type: "blob" })
      saveAs(content, "screenshots.zip")
    } finally {
      setExporting(false)
    }
  }, [images, summary.totalFiles])

  return (
    <>
      <Button
        onClick={() => setShowConfirm(true)}
        disabled={images.length === 0 || summary.totalFiles === 0 || exporting}
        className="w-full"
        size="lg"
      >
        {exporting ? (
          <>
            <Loader2 className="animate-spin" />
            Exporting...
          </>
        ) : (
          <>
            <Download />
            Export ZIP ({summary.totalFiles})
          </>
        )}
      </Button>

      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export confirmation</DialogTitle>
            <DialogDescription>
              {summary.totalFiles} files will be generated from{" "}
              {summary.screens.length} screenshot
              {summary.screens.length !== 1 ? "s" : ""}.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-64 space-y-3 overflow-y-auto">
            {summary.screens.map((screen, i) => (
              <div key={i}>
                {i > 0 && <Separator className="mb-3" />}
                <p className="mb-1 text-sm font-medium">{screen.name}/</p>
                <ul className="space-y-0.5 pl-4">
                  {screen.presets.map((preset) => (
                    <li
                      key={preset}
                      className="text-xs text-muted-foreground"
                    >
                      {preset}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirm(false)}>
              Cancel
            </Button>
            <Button onClick={handleExport}>
              <Download className="mr-2 size-4" />
              Export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
