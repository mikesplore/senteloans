// In-memory stub replacing @vercel/blob/client for AI Studio runtime.
// Uploaded files are stored in memory only and cleared on restart.

export interface BlobUploadResult {
  url: string
  pathname: string
  contentType: string
  contentDisposition: string
}

const blobStore = new Map<string, { dataUrl: string; contentType: string; size: number }>()

export async function upload(
  pathname: string,
  file: File | Blob,
  options?: {
    handleUploadUrl?: string
    access?: "public"
    contentType?: string
  },
): Promise<BlobUploadResult> {
  const contentType = options?.contentType || file.type || "application/octet-stream"
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ""))
    reader.onerror = () => reject(new Error("Failed to read file for upload"))
    reader.readAsDataURL(file)
  })

  blobStore.set(pathname, { dataUrl, contentType, size: file.size })

  return {
    url: dataUrl,
    pathname,
    contentType,
    contentDisposition: `inline; filename="${pathname.split("/").pop() || "file"}"`,
  }
}

export function getStoredBlob(pathname: string) {
  return blobStore.get(pathname) ?? null
}
