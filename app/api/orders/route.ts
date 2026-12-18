import { NextResponse } from 'next/server'
import { checkRateLimit, getClientIp } from '@/lib/security'
import { getAdminSession } from '@/lib/server-auth'
import { readSiteContent } from '@/lib/server-content'
import {
  deleteOrderById,
  OrderRecord,
  OrderStatus,
  readOrders,
  saveOrder,
  sendTelegramAlert,
} from '@/lib/server-records'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }
  const orders = await readOrders()
  return NextResponse.json({ orders }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request)
    const rl = checkRateLimit(`order:${ip}`, 8, 15 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Bạn đang gửi quá nhiều đơn. Vui lòng chờ vài phút.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const customerName = String(body?.customerName || '').trim()
    const phone = String(body?.phone || '').trim()
    const address = String(body?.address || '').trim()
    const items = Array.isArray(body?.items) ? body.items : []

    if (!customerName || !phone || items.length === 0) {
      return NextResponse.json(
        { error: 'Thiếu thông tin khách hàng hoặc giỏ hàng trống.' },
        { status: 400 }
      )
    }

    const content = await readSiteContent()
    const code = `NV-${Date.now().toString().slice(-6)}`
    const subtotal = Number(body?.subtotal) || 0
    const discountPercent = Number(body?.discountPercent) || 0
    const discountAmount = Number(body?.discountAmount) || 0
    const total = Number(body?.total) || Math.max(0, subtotal - discountAmount)
    const depositPercent = content.brand.depositPercent || 30
    const depositAmount = Math.round((total * depositPercent) / 100)

    const record: OrderRecord = {
      id: `ord-${Date.now()}`,
      code,
      createdAt: new Date().toISOString(),
      customerName,
      phone,
      address,
      paymentMethod: body?.paymentMethod === 'vietqr' ? 'vietqr' : 'showroom',
      rentalStartDate: body?.rentalStartDate || undefined,
      rentalEndDate: body?.rentalEndDate || undefined,
      eventDate: body?.eventDate || undefined,
      items,
      subtotal,
      promoCode: body?.promoCode || null,
      discountPercent,
      discountAmount,
      total,
      depositAmount,
      status: 'moi',
    }

    await saveOrder(record)

    const summaryLines = [
      `🔔 ĐƠN HÀNG MỚI ${code} — ${content.brand.name}`,
      `👤 Khách: ${customerName} (${phone})`,
      `💳 Thanh toán: ${record.paymentMethod === 'vietqr' ? 'Chuyển khoản VietQR' : 'Tại Showroom'}`,
      `💰 Tổng tiền: ${total.toLocaleString('vi-VN')}đ (Cọc: ${depositAmount.toLocaleString('vi-VN')}đ)`,
      record.rentalStartDate
        ? `📅 Thuê: ${record.rentalStartDate} → ${record.rentalEndDate || '...'}`
        : '',
      `📦 Số sản phẩm: ${items.length}`,
    ]
      .filter(Boolean)
      .join('\n')

    await sendTelegramAlert(
      content.brand.telegramBotToken,
      content.brand.telegramChatId,
      summaryLines
    )

    return NextResponse.json({ ok: true, order: record })
  } catch {
    return NextResponse.json(
      { error: 'Không thể tạo đơn hàng.' },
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
    const status = body?.status as OrderStatus | undefined
    const adminNote =
      typeof body?.adminNote === 'string' ? body.adminNote : undefined

    const orders = await readOrders()
    const existing = orders.find((o) => o.id === id)
    if (!existing) {
      return NextResponse.json(
        { error: 'Không tìm thấy đơn hàng.' },
        { status: 404 }
      )
    }

    const updated: OrderRecord = {
      ...existing,
      ...(status ? { status } : {}),
      ...(adminNote !== undefined ? { adminNote } : {}),
    }
    await saveOrder(updated)
    return NextResponse.json({ ok: true, order: updated })
  } catch {
    return NextResponse.json(
      { error: 'Không thể cập nhật đơn hàng.' },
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
    return NextResponse.json({ error: 'Thiếu mã đơn hàng.' }, { status: 400 })
  }
  await deleteOrderById(id)
  return NextResponse.json({ ok: true })
}
