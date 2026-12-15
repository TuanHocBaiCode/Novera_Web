import fs from 'fs/promises'
import path from 'path'
import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/server-auth'
import {
  isSupabaseConfigured,
  supabaseUploadImage,
} from '@/lib/supabase-rest'

const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'])
const MAX_SIZE_BYTES = 8 * 1024 * 1024 // 8MB

export async function POST(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json(
      { error: 'Bạn cần đăng nhập Admin để tải ảnh lên.' },
      { status: 401 }
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    if (!file) {
      return NextResponse.json(
        { error: 'Chưa chọn tệp hình ảnh.' },
        { status: 400 }
      )
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'Ảnh vượt quá giới hạn 8MB.' },
        { status: 400 }
      )
    }

    const origExt = path.extname(file.name).toLowerCase() || '.jpg'
    const ext = ALLOWED_EXTS.has(origExt) ? origExt : '.jpg'
    const baseName = path
      .basename(file.name, path.extname(file.name))
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40)
    const fileName = `${Date.now()}-${baseName || 'image'}${ext}`
    const buffer = Buffer.from(await file.arrayBuffer())

    // Use Supabase Storage when configured (Vercel production)
    if (isSupabaseConfigured()) {
      const publicUrl = await supabaseUploadImage(
        fileName,
        buffer,
        file.type || 'image/jpeg'
      )
      return NextResponse.json({ ok: true, url: publicUrl })
    }

    // Fallback to local public/uploads/ for local dev
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    await fs.mkdir(uploadDir, { recursive: true })
    await fs.writeFile(path.join(uploadDir, fileName), buffer)

    return NextResponse.json({ ok: true, url: `/uploads/${fileName}` })
  } catch {
    return NextResponse.json(
      { error: 'Không thể tải ảnh lên máy chủ.' },
      { status: 500 }
    )
  }
}
