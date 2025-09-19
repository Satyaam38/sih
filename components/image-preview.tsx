"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, ZoomIn } from "lucide-react"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"

interface ImagePreviewProps {
  file: File
  onRemove: () => void
}

export function ImagePreview({ file, onRemove }: ImagePreviewProps) {
  const [imageUrl, setImageUrl] = useState<string>(() => {
    return URL.createObjectURL(file)
  })

  return (
    <div className="relative group">
      <div className="relative w-full h-32 bg-muted rounded-lg overflow-hidden">
        <img src={imageUrl || "/placeholder.svg"} alt="Preview" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary" size="sm">
                <ZoomIn className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <img
                src={imageUrl || "/placeholder.svg"}
                alt="Full size preview"
                className="w-full h-auto max-h-[80vh] object-contain"
              />
            </DialogContent>
          </Dialog>
          <Button variant="destructive" size="sm" onClick={onRemove}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-1 truncate">
        {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
      </p>
    </div>
  )
}
