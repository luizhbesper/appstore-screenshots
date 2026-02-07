import type { PercentCrop } from "react-image-crop"

export interface Preset {
  id: string
  name: string
  store: "apple" | "google"
  width: number
  height: number
  suffix: string
}

export interface CropData {
  enabled: boolean
  crop: PercentCrop | null
}

export interface ScreenImage {
  id: string
  file: File
  url: string
  cropDataMap: Record<string, CropData>
}
