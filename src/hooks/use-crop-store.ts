import { useCallback, useMemo, useState } from "react"
import type { PercentCrop } from "react-image-crop"
import type { CropData, ScreenImage } from "@/types"
import { PRESETS } from "@/data/presets"

let nextId = 0

function computeDefaultCrop(
  imageWidth: number,
  imageHeight: number,
  presetWidth: number,
  presetHeight: number,
): PercentCrop {
  const aspect = presetWidth / presetHeight
  const imageAspect = imageWidth / imageHeight

  let cropWidthPct: number
  let cropHeightPct: number

  if (aspect > imageAspect) {
    cropWidthPct = 90
    cropHeightPct =
      ((cropWidthPct / 100) * (imageWidth / imageHeight) * (1 / aspect)) * 100
  } else {
    cropHeightPct = 80
    cropWidthPct =
      ((cropHeightPct / 100) * (imageHeight / imageWidth) * aspect) * 100
  }

  cropWidthPct = Math.min(cropWidthPct, 95)
  cropHeightPct = Math.min(cropHeightPct, 95)

  return {
    unit: "%",
    x: (100 - cropWidthPct) / 2,
    y: (100 - cropHeightPct) / 2,
    width: cropWidthPct,
    height: cropHeightPct,
  }
}

function buildInitialCropData(): Record<string, CropData> {
  const map: Record<string, CropData> = {}
  for (const preset of PRESETS) {
    map[preset.id] = { enabled: true, crop: null }
  }
  return map
}

function buildCropDataWithDefaults(
  imageWidth: number,
  imageHeight: number,
): Record<string, CropData> {
  const map: Record<string, CropData> = {}
  for (const preset of PRESETS) {
    map[preset.id] = {
      enabled: true,
      crop: computeDefaultCrop(imageWidth, imageHeight, preset.width, preset.height),
    }
  }
  return map
}

function createScreenImage(file: File): Promise<ScreenImage> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({
        id: String(nextId++),
        file,
        url,
        cropDataMap: buildCropDataWithDefaults(img.naturalWidth, img.naturalHeight),
      })
    }
    img.src = url
  })
}

export function useCropStore() {
  const [images, setImages] = useState<ScreenImage[]>([])
  const [activeImageId, setActiveImageId] = useState<string | null>(null)
  const [activePresetId, setActivePresetId] = useState<string>(PRESETS[0].id)

  const addImages = useCallback(async (files: File[]) => {
    const screens = await Promise.all(files.map(createScreenImage))
    setImages((prev) => [...prev, ...screens])
    setActiveImageId((prev) => prev ?? screens[0]?.id ?? null)
  }, [])

  const removeImage = useCallback(
    (id: string) => {
      setImages((prev) => {
        const next = prev.filter((img) => img.id !== id)
        if (activeImageId === id) {
          setActiveImageId(next.length > 0 ? next[0].id : null)
        }
        return next
      })
    },
    [activeImageId],
  )

  const clearAll = useCallback(() => {
    setImages([])
    setActiveImageId(null)
  }, [])

  const togglePreset = useCallback(
    (presetId: string) => {
      if (!activeImageId) return
      setImages((prev) =>
        prev.map((img) =>
          img.id === activeImageId
            ? {
                ...img,
                cropDataMap: {
                  ...img.cropDataMap,
                  [presetId]: {
                    ...img.cropDataMap[presetId],
                    enabled: !img.cropDataMap[presetId].enabled,
                  },
                },
              }
            : img,
        ),
      )
    },
    [activeImageId],
  )

  const updateCrop = useCallback(
    (presetId: string, crop: PercentCrop) => {
      if (!activeImageId) return
      setImages((prev) =>
        prev.map((img) =>
          img.id === activeImageId
            ? {
                ...img,
                cropDataMap: {
                  ...img.cropDataMap,
                  [presetId]: { ...img.cropDataMap[presetId], crop },
                },
              }
            : img,
        ),
      )
    },
    [activeImageId],
  )

  const activeImage = useMemo(
    () => images.find((img) => img.id === activeImageId) ?? null,
    [images, activeImageId],
  )

  const activePreset = useMemo(
    () => PRESETS.find((p) => p.id === activePresetId) ?? PRESETS[0],
    [activePresetId],
  )

  const activeCropDataMap = activeImage?.cropDataMap ?? buildInitialCropData()

  const enabledPresets = useMemo(
    () => PRESETS.filter((p) => activeCropDataMap[p.id]?.enabled),
    [activeCropDataMap],
  )

  return {
    images,
    activeImage,
    activeImageId,
    activePresetId,
    activePreset,
    activeCropDataMap,
    enabledPresets,
    addImages,
    removeImage,
    clearAll,
    setActiveImageId,
    setActivePresetId,
    togglePreset,
    updateCrop,
  }
}
