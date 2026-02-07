import { Header } from "@/components/header"
import { ImageUploader } from "@/components/image-uploader"
import { ScreenStrip } from "@/components/screen-strip"
import { PresetPanel } from "@/components/preset-panel"
import { CropWorkspace } from "@/components/crop-workspace"
import { ExportButton } from "@/components/export-button"
import { useCropStore } from "@/hooks/use-crop-store"
import { PRESETS } from "@/data/presets"

export default function App() {
  const {
    images,
    activeImage,
    activeImageId,
    activePresetId,
    activePreset,
    activeCropDataMap,
    addImages,
    removeImage,
    setActiveImageId,
    setActivePresetId,
    togglePreset,
    updateCrop,
  } = useCropStore()

  if (images.length === 0) {
    return (
      <div className="flex h-screen flex-col">
        <Header />
        <ImageUploader onImagesSelect={addImages} />
      </div>
    )
  }

  const activeCropData = activeCropDataMap[activePresetId] ?? {
    enabled: true,
    crop: null,
  }

  return (
    <div className="flex h-screen flex-col">
      <Header />

      {/* Screen thumbnails strip */}
      <ScreenStrip
        images={images}
        activeImageId={activeImageId}
        onSelect={setActiveImageId}
        onRemove={removeImage}
        onAdd={addImages}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - hidden on mobile */}
        <aside className="hidden w-72 flex-col border-r border-border md:flex">
          {activeImage && (
            <div className="px-4 py-3">
              <p className="truncate text-sm font-medium text-muted-foreground">
                {activeImage.file.name}
              </p>
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <PresetPanel
              cropDataMap={activeCropDataMap}
              activePresetId={activePresetId}
              onTogglePreset={togglePreset}
              onSelectPreset={setActivePresetId}
            />
          </div>

          <div className="border-t border-border p-4">
            <ExportButton images={images} />
          </div>
        </aside>

        {/* Workspace */}
        <main className="flex-1 overflow-hidden bg-background">
          {activeImage && (
            <CropWorkspace
              imageUrl={activeImage.url}
              activePreset={activePreset}
              cropData={activeCropData}
              onCropChange={updateCrop}
            />
          )}
        </main>
      </div>

      {/* Mobile bottom bar */}
      <div className="border-t border-border p-3 md:hidden">
        <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setActivePresetId(preset.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                preset.id === activePresetId
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
        <ExportButton images={images} />
      </div>
    </div>
  )
}
