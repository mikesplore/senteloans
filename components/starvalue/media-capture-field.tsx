"use client"

import React, { useRef, useState } from "react"
import { Camera, FileText, Image as ImageIcon, Paperclip, X } from "lucide-react"
import { toast } from "sonner"

interface MediaCaptureFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  allowPdf?: boolean
  hint?: string
}

export function MediaCaptureField({
  label,
  value,
  onChange,
  allowPdf = false,
  hint,
}: MediaCaptureFieldProps) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const pdfRef = useRef<HTMLInputElement>(null)
  const [fileName, setFileName] = useState("")

  const readFile = (file?: File) => {
    if (!file) return
    if (file.size > 3 * 1024 * 1024) {
      toast.error("File must be smaller than 3 MB.")
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setFileName(file.name)
      onChange(String(reader.result || ""))
    }
    reader.onerror = () => toast.error("Could not read selected file.")
    reader.readAsDataURL(file)
  }

  const isImage = value.startsWith("data:image/") || /\.(png|jpe?g|webp)$/i.test(value)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">{label}</span>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("")
              setFileName("")
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {value && (
        <div className="rounded-xl border border-border bg-muted/40 p-2 flex items-center gap-3">
          {isImage ? (
            <img
              src={value}
              alt={label}
              className="w-12 h-12 rounded-lg object-cover shrink-0 border border-border"
            />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-[#0E4D45]/10 text-[#0E4D45] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-foreground truncate">
              {fileName || "Attached file"}
            </p>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400">Ready to save</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => cameraRef.current?.click()}
          className="h-11 px-3 rounded-xl border border-border bg-card hover:bg-muted/60 text-xs font-semibold text-foreground flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Camera className="w-4 h-4 text-[#0E4D45] dark:text-emerald-400 shrink-0" />
          <span>Take photo</span>
        </button>
        <button
          type="button"
          onClick={() => galleryRef.current?.click()}
          className="h-11 px-3 rounded-xl border border-border bg-card hover:bg-muted/60 text-xs font-semibold text-foreground flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ImageIcon className="w-4 h-4 text-[#0E4D45] dark:text-emerald-400 shrink-0" />
          <span>Gallery</span>
        </button>
      </div>

      {allowPdf && (
        <button
          type="button"
          onClick={() => pdfRef.current?.click()}
          className="w-full h-10 px-3 rounded-xl border border-dashed border-border bg-card hover:bg-muted/50 text-xs font-semibold text-muted-foreground hover:text-foreground flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Paperclip className="w-3.5 h-3.5" />
          <span>Choose PDF</span>
        </button>
      )}

      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          readFile(e.target.files?.[0])
          e.target.value = ""
        }}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          readFile(e.target.files?.[0])
          e.target.value = ""
        }}
      />
      {allowPdf && (
        <input
          ref={pdfRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            readFile(e.target.files?.[0])
            e.target.value = ""
          }}
        />
      )}
    </div>
  )
}
