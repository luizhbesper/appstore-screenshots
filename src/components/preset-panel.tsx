import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { PRESETS } from "@/data/presets"
import type { CropData, Preset } from "@/types"
import { cn } from "@/lib/utils"

interface PresetPanelProps {
  cropDataMap: Record<string, CropData>
  activePresetId: string
  onTogglePreset: (id: string) => void
  onSelectPreset: (id: string) => void
}

function PresetGroup({
  label,
  presets,
  cropDataMap,
  activePresetId,
  onTogglePreset,
  onSelectPreset,
}: {
  label: string
  presets: Preset[]
  cropDataMap: Record<string, CropData>
  activePresetId: string
  onTogglePreset: (id: string) => void
  onSelectPreset: (id: string) => void
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <div className="space-y-1">
        {presets.map((preset) => {
          const data = cropDataMap[preset.id]
          const isActive = preset.id === activePresetId

          return (
            <div
              key={preset.id}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 transition-colors",
                isActive ? "bg-accent" : "hover:bg-accent/50",
              )}
            >
              <Checkbox
                checked={data?.enabled ?? false}
                onCheckedChange={() => onTogglePreset(preset.id)}
              />
              <button
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className="flex flex-1 items-baseline gap-2 text-left"
              >
                <span className="text-sm font-medium">{preset.name}</span>
                <span className="text-xs text-muted-foreground">
                  {preset.width}x{preset.height}
                </span>
              </button>
              {data?.crop && (
                <span className="size-1.5 rounded-full bg-green-500" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function PresetPanel({
  cropDataMap,
  activePresetId,
  onTogglePreset,
  onSelectPreset,
}: PresetPanelProps) {
  const applePresets = PRESETS.filter((p) => p.store === "apple")
  const googlePresets = PRESETS.filter((p) => p.store === "google")

  return (
    <div className="space-y-4">
      <PresetGroup
        label="Apple App Store"
        presets={applePresets}
        cropDataMap={cropDataMap}
        activePresetId={activePresetId}
        onTogglePreset={onTogglePreset}
        onSelectPreset={onSelectPreset}
      />
      <Separator />
      <PresetGroup
        label="Google Play"
        presets={googlePresets}
        cropDataMap={cropDataMap}
        activePresetId={activePresetId}
        onTogglePreset={onTogglePreset}
        onSelectPreset={onSelectPreset}
      />
    </div>
  )
}
