import { useCallback, useRef } from "react"
import { Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { ScreenImage } from "@/types"
import { cn } from "@/lib/utils"

interface ScreenStripProps {
  images: ScreenImage[]
  activeImageId: string | null
  onSelect: (id: string) => void
  onRemove: (id: string) => void
  onAdd: (files: File[]) => void
}

export function ScreenStrip({
  images,
  activeImageId,
  onSelect,
  onRemove,
  onAdd,
}: ScreenStripProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (!files) return
      const valid = Array.from(files).filter((f) =>
        f.type.startsWith("image/"),
      )
      if (valid.length > 0) onAdd(valid)
      e.target.value = ""
    },
    [onAdd],
  )

  return (
    <div className="flex items-center gap-2 overflow-x-auto border-b border-border px-4 py-2">
      {images.map((img) => (
        <div key={img.id} className="group relative shrink-0">
          <button
            type="button"
            onClick={() => onSelect(img.id)}
            className={cn(
              "h-14 w-10 overflow-hidden rounded-md border-2 transition-colors",
              img.id === activeImageId
                ? "border-primary"
                : "border-transparent hover:border-muted-foreground/30",
            )}
          >
            <img
              src={img.url}
              alt={img.file.name}
              className="h-full w-full object-cover"
            />
          </button>
          <button
            type="button"
            onClick={() => onRemove(img.id)}
            className="absolute -right-1 -top-1 hidden size-4 items-center justify-center rounded-full bg-destructive text-white group-hover:flex"
          >
            <X className="size-2.5" />
          </button>
        </div>
      ))}

      <Button
        variant="outline"
        size="icon-sm"
        className="shrink-0"
        onClick={() => inputRef.current?.click()}
        title="Add screenshots"
      >
        <Plus className="size-4" />
      </Button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleChange}
        className="hidden"
      />
    </div>
  )
}
