import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { revalidatePath } from "next/cache"
import fs from "fs"
import path from "path"
import { getDb } from "@/lib/mongodb"

const ALLOWED_TYPES: Record<string, { mime: string[]; ext: string[]; defaultMime: string }> = {
  profile: {
    mime: ["image/jpeg", "image/png", "image/webp"],
    ext: [".jpg", ".jpeg", ".png", ".webp"],
    defaultMime: "image/jpeg",
  },
  logo: {
    mime: ["image/jpeg", "image/png", "image/webp", "image/svg+xml", "image/x-icon"],
    ext: [".jpg", ".jpeg", ".png", ".webp", ".svg", ".ico"],
    defaultMime: "image/jpeg",
  },
  resume: {
    mime: ["application/pdf", "application/x-pdf"],
    ext: [".pdf"],
    defaultMime: "application/pdf",
  },
}

const FILE_NAMES: Record<string, string> = {
  profile: "Profile.jpeg",
  logo: "logo.jpg",
  resume: "resume.pdf",
}

export async function POST(request: NextRequest) {
  try {
    const session = request.cookies.get("admin_session")
    if (!session || session.value !== "authenticated") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File | null
    const type = formData.get("type") as string | null

    if (!file || !type) {
      return NextResponse.json({ error: "File and type are required" }, { status: 400 })
    }

    const allowed = ALLOWED_TYPES[type]
    if (!allowed) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 })
    }

    const fileExt = path.extname(file.name || "").toLowerCase()
    const mimeMatches = file.type ? allowed.mime.includes(file.type) : false
    const extMatches = fileExt ? allowed.ext.includes(fileExt) : false

    if (!mimeMatches && !extMatches) {
      return NextResponse.json(
        { error: `Invalid file format. Allowed: ${allowed.ext.join(", ")}` },
        { status: 400 }
      )
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large. Maximum size is 10MB" }, { status: 400 })
    }

    const fileName = FILE_NAMES[type]
    const mimeType = mimeMatches ? file.type : allowed.defaultMime
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    let savedToDb = false
    let savedToDisk = false
    let dbError: unknown = null

    // 1. Persist to MongoDB (works on Vercel serverless where filesystem is read-only)
    try {
      const db = await getDb()
      await db.collection("assets").replaceOne(
        { _id: type as any },
        {
          _id: type as any,
          fileName,
          mimeType,
          data: buffer,
          size: buffer.length,
          updatedAt: new Date(),
        },
        { upsert: true }
      )
      savedToDb = true
    } catch (err) {
      dbError = err
      console.error("MongoDB asset upload error:", err)
    }

    // 2. Best-effort write to /public for local dev parity (ignored on read-only serverless FS)
    try {
      const publicDir = path.join(process.cwd(), "public")
      const filePath = path.join(publicDir, fileName)
      fs.writeFileSync(filePath, buffer)
      savedToDisk = true
    } catch {
      // Expected on read-only production filesystems (e.g., Vercel)
    }

    if (!savedToDb && !savedToDisk) {
      const detail = dbError instanceof Error ? dbError.message : "Storage unavailable"
      return NextResponse.json({ error: `Upload failed: ${detail}` }, { status: 500 })
    }

    try {
      revalidatePath("/")
      revalidatePath("/resume")
      revalidatePath("/admin")
    } catch {
      // ignore cache revalidation warnings
    }

    return NextResponse.json({
      success: true,
      fileName,
      url: `/api/assets/${type}`,
    })
  } catch (err) {
    console.error("Upload error:", err)
    const message = err instanceof Error ? err.message : "Upload failed"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
