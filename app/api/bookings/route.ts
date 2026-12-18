import { NextResponse } from 'next/server'
import { checkRateLimit, getClientIp } from '@/lib/security'
import { getAdminSession } from '@/lib/server-auth'
import { readSiteContent } from '@/lib/server-content'
import {
  BookingRecord,
  BookingStatus,
  deleteBookingById,
  readBookings,
  saveBooking,
  sendTelegramAlert,
} from '@/lib/server-records'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }
  const bookings = await readBookings()
  return NextResponse.json(
    { bookings },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request)
    const rl = checkRateLimit(`booking:${ip}`, 8, 15 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Bạn đang gửi quá nhiều yêu cầu. Vui lòng chờ vài phút.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const fullName = String(body?.fullName || '').trim()
    const phone = String(body?.phone || '').trim()

    if (!fullName || !phone) {
      return NextResponse.json(
        { error: 'Vui lòng nhập họ tên và số điện thoại.' },
        { status: 400 }
      )
    }

    const content = await readSiteContent()
    const code = `AT-${Date.now().toString().slice(-6)}`
    const record: BookingRecord = {
      id: `bk-${Date.now()}`,
      code,
      createdAt: new Date().toISOString(),
      fullName,
      phone,
      serviceType: String(body?.serviceType || 'May đo riêng'),
      category: String(body?.category || 'Áo Cưới'),
      visitDate: String(body?.visitDate || ''),
      metrics: body?.metrics || {
        height: 165,
        bust: 86,
        waist: 66,
        hip: 92,
        recommendedSize: 'S',
      },
      note: String(body?.note || ''),
      status: 'moi',
    }

    await saveBooking(record)

    const summaryLines = [
      `📅 LỊCH HẸN ATELIER MỚI ${code} — ${content.brand.name}`,
      `👤 Khách: ${fullName} (${phone})`,
      `✨ Nhu cầu: ${record.serviceType} • ${record.category}`,
      record.visitDate ? `🗓️ Ngày hẹn: ${record.visitDate}` : '',
      `📏 Số đo CAD: Cao ${record.metrics.height} • Ngực ${record.metrics.bust} • Eo ${record.metrics.waist} • Mông ${record.metrics.hip} (Size ${record.metrics.recommendedSize})`,
      record.note ? `📝 Ghi chú: ${record.note}` : '',
    ]
      .filter(Boolean)
      .join('\n')

    await sendTelegramAlert(
      content.brand.telegramBotToken,
      content.brand.telegramChatId,
      summaryLines
    )

    return NextResponse.json({ ok: true, booking: record })
  } catch {
    return NextResponse.json(
      { error: 'Không thể lưu lịch hẹn.' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }
  try {
    const body = await request.json()
    const id = String(body?.id || '')
    const status = body?.status as BookingStatus | undefined

    const bookings = await readBookings()
    const existing = bookings.find((b) => b.id === id)
    if (!existing) {
      return NextResponse.json(
        { error: 'Không tìm thấy lịch hẹn.' },
        { status: 404 }
      )
    }
    const updated: BookingRecord = {
      ...existing,
      ...(status ? { status } : {}),
    }
    await saveBooking(updated)
    return NextResponse.json({ ok: true, booking: updated })
  } catch {
    return NextResponse.json(
      { error: 'Không thể cập nhật lịch hẹn.' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) {
    return NextResponse.json({ error: 'Thiếu mã lịch hẹn.' }, { status: 400 })
  }
  await deleteBookingById(id)
  return NextResponse.json({ ok: true })
}
