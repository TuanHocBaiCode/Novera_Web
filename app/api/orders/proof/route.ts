import fs from 'fs/promises'
import path from 'path'
import { NextResponse } from 'next/server'
import { readSiteContent } from '@/lib/server-content'
import {
  readOrders,
  saveOrder,
  sendTelegramAlert,
} from '@/lib/server-records'
import {
  isSupabaseConfigured,
  supabaseUploadImage,
} from '@/lib/supabase-rest'

const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'])
const MAX_SIZE_BYTES = 8 * 1024 * 1024 // 8MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const orderId = String(formData.get('orderId') || '').trim()
    const orderCode = String(formData.get('orderCode') || '').trim()
    const file = formData.get('file') as File | null

    if (!orderId || !orderCode || !file) {
      return NextResponse.json(
        { error: 'Thiếu thông tin đơn hàng hoặc ảnh chuyển khoản.' },
        { status: 400 }
      )
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'Ảnh vượt quá giới hạn 8MB.' },
        { status: 400 }
      )
    }

    const orders = await readOrders()
    const existing = orders.find(
      (o) =>
        o.id === orderId && o.code.toUpperCase() === orderCode.toUpperCase()
    )
    if (!existing) {
      return NextResponse.json(
        { error: 'Không tìm thấy đơn hàng tương ứng.' },
        { status: 404 }
      )
    }

    const origExt = path.extname(file.name).toLowerCase() || '.jpg'
    const ext = ALLOWED_EXTS.has(origExt) ? origExt : '.jpg'
    const safeCode = orderCode.replace(/[^a-zA-Z0-9_-]/g, '')
    const fileName = `bill-${safeCode}-${Date.now()}${ext}`
    const buffer = Buffer.from(await file.arrayBuffer())

    let url = ''
    if (isSupabaseConfigured()) {
      url = await supabaseUploadImage(
        fileName,
        buffer,
        file.type || 'image/jpeg'
      )
    } else {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads')
      await fs.mkdir(uploadDir, { recursive: true })
      await fs.writeFile(path.join(uploadDir, fileName), buffer)
      url = `/uploads/${fileName}`
    }

    const updated = {
      ...existing,
      paymentProofUrl: url,
      paymentProofUploadedAt: new Date().toISOString(),
    }
    await saveOrder(updated)

    const content = await readSiteContent()
    await sendTelegramAlert(
      content.brand.telegramBotToken,
      content.brand.telegramChatId,
      `📸 KHÁCH ĐÃ GỬI ẢNH THANH TOÁN — Đơn ${existing.code}\n👤 ${existing.customerName} (${existing.phone})\n🖼️ Xem ảnh: ${url}`
    )

    return NextResponse.json({ ok: true, url })
  } catch {
    return NextResponse.json(
      { error: 'Không thể tải ảnh xác nhận lên máy chủ.' },
      { status: 500 }
    )
  }
}
