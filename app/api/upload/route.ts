import fs from 'fs/promises'
import path from 'path'
import { NextResponse } from 'next/server'
import {
  checkRateLimit,
  getClientIp,
  validateImageBuffer,
} from '@/lib/security'
import { getAdminSession } from '@/lib/server-auth'
import {
  isSupabaseConfigured,
  supabaseUploadImage,
} from '@/lib/supabase-rest'

const MAX_SIZE_BYTES = 8 * 1024 * 1024 // 8MB

export async function POST(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json(
      { error: 'Bạn cần đăng nhập Admin để tải ảnh lên.' },
      { status: 401 }
    )
  }

  const ip = getClientIp(request)
  const rl = checkRateLimit(`admin-upload:${ip}`, 40, 10 * 60 * 1000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Tải lên quá nhanh. Vui lòng thử lại sau ít phút.' },
      { status: 429 }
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

    const buffer = Buffer.from(await file.arrayBuffer())
    const check = validateImageBuffer(buffer)
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 })
    }

    const baseName = path
      .basename(file.name, path.extname(file.name))
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40)
    const fileName = `${Date.now()}-${baseName || 'image'}${check.ext}`

    if (isSupabaseConfigured()) {
      const publicUrl = await supabaseUploadImage(
        fileName,
        buffer,
        check.contentType
      )
      return NextResponse.json({ ok: true, url: publicUrl })
    }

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
