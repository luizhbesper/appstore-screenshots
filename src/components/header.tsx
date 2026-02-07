import { Crop } from "lucide-react"

export function Header() {
  return (
    <header className="flex items-center gap-3 border-b border-border px-6 py-4">
      <Crop className="size-5 text-primary" />
      <h1 className="text-lg font-semibold tracking-tight">Store Screens</h1>
    </header>
  )
}
