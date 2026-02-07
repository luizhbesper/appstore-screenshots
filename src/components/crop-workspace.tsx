import { useCallback } from "react"
import ReactCrop, { type PercentCrop } from "react-image-crop"
import "react-image-crop/dist/ReactCrop.css"
import type { CropData, Preset } from "@/types"
import { Badge } from "@/components/ui/badge"

interface CropWorkspaceProps {
  imageUrl: string
  activePreset: Preset
  cropData: CropData
  onCropChange: (presetId: string, crop: PercentCrop) => void
}

export function CropWorkspace({
  imageUrl,
  activePreset,
  cropData,
  onCropChange,
}: CropWorkspaceProps) {
  const aspect = activePreset.width / activePreset.height

  const handleImageLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      if (cropData.crop) return

      const { width, height } = e.currentTarget

      const imageAspect = width / height
      let cropWidthPct: number
      let cropHeightPct: number

      if (aspect > imageAspect) {
        cropWidthPct = 90
        cropHeightPct = (cropWidthPct / 100) * (width / height) * (1 / aspect) * 100
      } else {
        cropHeightPct = 80
        cropWidthPct = (cropHeightPct / 100) * (height / width) * aspect * 100
      }

      cropWidthPct = Math.min(cropWidthPct, 95)
      cropHeightPct = Math.min(cropHeightPct, 95)

      const initialCrop: PercentCrop = {
        unit: "%",
        x: (100 - cropWidthPct) / 2,
        y: (100 - cropHeightPct) / 2,
        width: cropWidthPct,
        height: cropHeightPct,
      }
      onCropChange(activePreset.id, initialCrop)
    },
    [activePreset.id, aspect, cropData.crop, onCropChange],
  )

  const handleCropChange = useCallback(
    (_pixelCrop: unknown, percentCrop: PercentCrop) => {
      onCropChange(activePreset.id, percentCrop)
    },
    [activePreset.id, onCropChange],
  )

  const crop = cropData.crop ?? undefined

  return (
    <div className="flex h-full flex-col items-center gap-4 overflow-auto p-4">
      <div className="flex items-center gap-2">
        <Badge variant="outline">{activePreset.name}</Badge>
        <span className="text-xs text-muted-foreground">
          {activePreset.width} x {activePreset.height}
        </span>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <ReactCrop
          crop={crop}
          onChange={handleCropChange}
          aspect={aspect}
          className="max-h-[calc(100vh-12rem)]"
        >
          <img
            src={imageUrl}
            alt="Screenshot"
            onLoad={handleImageLoad}
            className="max-h-[calc(100vh-12rem)] w-auto"
          />
        </ReactCrop>
      </div>
    </div>
  )
}
