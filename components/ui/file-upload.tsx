"use client"

import type React from "react"
import { useState, useRef, useCallback } from "react"
import { Upload, FileText, ImageIcon, AlertCircle, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface FileUploadProps {
  onUpload: (file: File) => Promise<void>
  accept?: string
  maxSize?: number // in MB
  currentUrl?: string
  label: string
  description?: string
  disabled?: boolean
  uploading?: boolean
}

export function FileUpload({
  onUpload,
  accept = "image/*,application/pdf",
  maxSize = 5,
  currentUrl,
  label,
  description,
  disabled = false,
  uploading = false,
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const validateFile = (file: File): string | null => {
    if (file.size > maxSize * 1024 * 1024) {
      return `File size must be less than ${maxSize}MB`
    }

    const acceptedTypes = accept.split(",").map((type) => type.trim())
    const isValidType = acceptedTypes.some((type) => {
      if (type === "image/*") return file.type.startsWith("image/")
      if (type === "application/pdf") return file.type === "application/pdf"
      return file.type === type
    })

    if (!isValidType) {
      return "File type not supported"
    }

    return null
  }

  const handleFile = useCallback(
    async (file: File) => {
      setError(null)

      const validationError = validateFile(file)
      if (validationError) {
        setError(validationError)
        return
      }

      // Create preview for images
      if (file.type.startsWith("image/")) {
        const reader = new FileReader()
        reader.onload = (e) => setPreview(e.target?.result as string)
        reader.readAsDataURL(file)
      }

      try {
        await onUpload(file)
        setPreview(null)
      } catch (err: any) {
        setError(err.message || "Upload failed")
        setPreview(null)
      }
    },
    [onUpload],
  )

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)

      if (disabled || uploading) return

      const files = Array.from(e.dataTransfer.files)
      if (files.length > 0) {
        handleFile(files[0])
      }
    },
    [disabled, uploading, handleFile],
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      e.preventDefault()
      if (disabled || uploading) return

      const files = Array.from(e.target.files || [])
      if (files.length > 0) {
        handleFile(files[0])
      }
    },
    [disabled, uploading, handleFile],
  )

  const openFileDialog = () => {
    if (!disabled && !uploading) {
      inputRef.current?.click()
    }
  }

  const getFileIcon = (url: string) => {
    if (url.includes(".pdf")) return <FileText className="h-4 w-4" />
    return <ImageIcon className="h-4 w-4" />
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">{label}</label>
        {currentUrl && (
          <a
            href={currentUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-primary hover:underline flex items-center gap-1"
          >
            {getFileIcon(currentUrl)}
            View current
          </a>
        )}
      </div>

      {description && <p className="text-xs text-muted-foreground">{description}</p>}

      <div
        className={cn(
          "relative border-2 border-dashed rounded-lg p-6 transition-colors",
          dragActive && !disabled && !uploading ? "border-primary bg-primary/5" : "border-muted-foreground/25",
          disabled || uploading ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-primary/50",
          error ? "border-destructive bg-destructive/5" : "",
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          disabled={disabled || uploading}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center space-y-2 text-center">
          {uploading ? (
            <>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="text-sm text-muted-foreground">Uploading...</p>
            </>
          ) : preview ? (
            <>
              <img src={preview || "/placeholder.svg"} alt="Preview" className="max-h-32 max-w-full rounded" />
              <p className="text-xs text-muted-foreground">Click to upload this file</p>
            </>
          ) : (
            <>
              <Upload className="h-8 w-8 text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm font-medium">Drop files here or click to browse</p>
                <p className="text-xs text-muted-foreground">Supports images and PDF files up to {maxSize}MB</p>
              </div>
            </>
          )}
        </div>

        {currentUrl && !preview && (
          <div className="absolute top-2 right-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}
    </div>
  )
}
