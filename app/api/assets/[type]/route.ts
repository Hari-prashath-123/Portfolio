import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import fs from "fs"
import path from "path"
import { getDb } from "@/lib/mongodb"

export const dynamic = "force-dynamic"
export const revalidate = 0

const ASSET_CONFIG: Record<string, { fileName: string; defaultMime: string; downloadName: string }> = {
  resume: {
    fileName: "resume.pdf",
    defaultMime: "application/pdf",
    downloadName: "Hariprashath-Resume.pdf",
  },
  profile: {
    fileName: "Profile.jpeg",
    defaultMime: "image/jpeg",
    downloadName: "Profile.jpeg",
  },
  logo: {
    fileName: "logo.jpg",
    defaultMime: "image/jpeg",
    downloadName: "logo.jpg",
  },
}

function toBuffer(data: unknown): Buffer | null {
  if (!data) return null
  if (Buffer.isBuffer(data)) return data
  if (data instanceof Uint8Array) return Buffer.from(data)
  if (typeof data === "object" && data !== null && "buffer" in data) {
    const bin = data as { buffer: Uint8Array; position?: number }
    const len = typeof bin.position === "number" ? bin.position : bin.buffer.byteLength
    return Buffer.from(bin.buffer.buffer, bin.buffer.byteOffset, len)
  }
  return null
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ type: string }> }
) {
  const { type } = await context.params
  const config = ASSET_CONFIG[type]

  if (!config) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 })
  }

  // 1. Try MongoDB first (persists across serverless deployments like Vercel)
  try {
    const db = await getDb()
    const doc = await db.collection("assets").findOne({ _id: type as any })
    if (doc) {
      const buffer = toBuffer(doc.data)
      if (buffer && buffer.length > 0) {
        return new NextResponse(new Uint8Array(buffer), {
          status: 200,
          headers: {
            "Content-Type": (doc.mimeType as string) || config.defaultMime,
            "Content-Disposition": `inline; filename="${config.downloadName}"`,
            "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          },
        })
      }
    }
  } catch (err) {
    console.warn(`[GET /api/assets/${type}] MongoDB read skipped:`, err)
  }

  // 2. Fallback to static file in /public
  try {
    const filePath = path.join(process.cwd(), "public", config.fileName)
    if (fs.existsSync(filePath)) {
      const fileBuffer = fs.readFileSync(filePath)
      return new NextResponse(new Uint8Array(fileBuffer), {
        status: 200,
        headers: {
          "Content-Type": config.defaultMime,
          "Content-Disposition": `inline; filename="${config.downloadName}"`,
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      })
    }
  } catch (err) {
    console.error(`[GET /api/assets/${type}] Fallback read error:`, err)
  }

  return NextResponse.json({ error: "Asset not found" }, { status: 404 })
}

