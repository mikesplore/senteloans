import { NextRequest, NextResponse } from "next/server"

// In-memory stub replacing @vercel/blob/client handleUpload for AI Studio runtime.
const uploadedBlobs = new Map<string, { pathname: string; contentType?: string; uploadedAt: string }>()

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      type?: string
      payload?: { pathname?: string; contentType?: string; blob?: { url?: string; pathname?: string } }
    }

    const pathname = body?.payload?.pathname || body?.payload?.blob?.pathname || `upload-${Date.now()}`
    uploadedBlobs.set(pathname, {
      pathname,
      contentType: body?.payload?.contentType,
      uploadedAt: new Date().toISOString(),
    })

    return NextResponse.json({
      type: body?.type || "blob.upload-completed",
      clientToken: "in-memory-stub-token",
      response: "ok",
      pathname,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Unknown error." }, { status: 400 })
  }
}
