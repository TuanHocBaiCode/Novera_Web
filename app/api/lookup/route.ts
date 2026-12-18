import { NextResponse } from 'next/server'
import { checkRateLimit, getClientIp } from '@/lib/security'
import { getUserSession } from '@/lib/server-auth'
import { readBookings, readOrders } from '@/lib/server-records'

export const dynamic = 'force-dynamic'

function normalizePhone(input: string): string {
  return input.replace(/[^0-9]/g, '')
}

function maskPhone(phone: string): string {
  const digits = normalizePhone(phone)
  if (digits.length < 7) return phone
  return `${digits.slice(0, 4)}***${digits.slice(-3)}`
}

function maskName(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length <= 1) return parts[0] || ''
  return `${parts[0]} *** ${parts[parts.length - 1]}`
}

export async function GET(request: Request) {
  const ip = getClientIp(request)
  const rl = checkRateLimit(`lookup:${ip}`, 20, 10 * 60 * 1000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Bạn đang tra cứu quá nhiều lần. Vui lòng thử lại sau ít phút.' },
      { status: 429 }
    )
  }

  const { searchParams } = new URL(request.url)
  const mine = searchParams.get('mine') === '1'
  const rawPhone = (searchParams.get('phone') || '').trim()
  const rawCode = (searchParams.get('code') || '').trim().toUpperCase()

  const userSession = await getUserSession()

  // Mode 1: Logged-in member viewing all their own orders & bookings
  if (mine && userSession) {
    const userPhone = normalizePhone(userSession.phone)
    const [allOrders, allBookings] = await Promise.all([
      readOrders(),
      readBookings(),
    ])

    const matchedOrders = allOrders
      .filter((o) => normalizePhone(o.phone) === userPhone)
      .map((o) => ({
        id: o.id,
        code: o.code,
        createdAt: o.createdAt,
        customerName: o.customerName,
        phone: o.phone,
        paymentMethod: o.paymentMethod,
        rentalStartDate: o.rentalStartDate,
        rentalEndDate: o.rentalEndDate,
        eventDate: o.eventDate,
        items: o.items,
        subtotal: o.subtotal,
        promoCode: o.promoCode,
        discountPercent: o.discountPercent,
        discountAmount: o.discountAmount,
        total: o.total,
        depositAmount: o.depositAmount,
        status: o.status,
        paymentProofUrl: o.paymentProofUrl,
        hasPaymentProof: Boolean(o.paymentProofUrl),
      }))

    const matchedBookings = allBookings
      .filter((b) => normalizePhone(b.phone) === userPhone)
      .map((b) => ({
        id: b.id,
        code: b.code,
        createdAt: b.createdAt,
        fullName: b.fullName,
        phone: b.phone,
        serviceType: b.serviceType,
        category: b.category,
        visitDate: b.visitDate,
        metrics: b.metrics,
        note: '',
        status: b.status,
      }))

    return NextResponse.json(
      { orders: matchedOrders, bookings: matchedBookings, mode: 'member' },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  }

  // Mode 2: Public guest lookup — requires BOTH phone AND matching code (NV-... or AT-...)
  const normalizedPhone = normalizePhone(rawPhone)
  if (normalizedPhone.length < 8 || !rawCode) {
    return NextResponse.json(
      {
        error:
          'Để bảo mật thông tin, vui lòng nhập cả Số điện thoại và Mã đơn (NV-... hoặc AT-...).',
      },
      { status: 400 }
    )
  }

  const [allOrders, allBookings] = await Promise.all([
    readOrders(),
    readBookings(),
  ])

  const matchedOrders = allOrders
    .filter(
      (o) =>
        normalizePhone(o.phone) === normalizedPhone &&
        o.code.toUpperCase() === rawCode
    )
    .map((o) => ({
      id: o.id,
      code: o.code,
      createdAt: o.createdAt,
      customerName: maskName(o.customerName),
      phone: maskPhone(o.phone),
      paymentMethod: o.paymentMethod,
      rentalStartDate: o.rentalStartDate,
      rentalEndDate: o.rentalEndDate,
      eventDate: o.eventDate,
      items: o.items,
      subtotal: o.subtotal,
      promoCode: o.promoCode,
      discountPercent: o.discountPercent,
      discountAmount: o.discountAmount,
      total: o.total,
      depositAmount: o.depositAmount,
      status: o.status,
      // Do not expose raw receipt URL on unauthenticated lookup
      paymentProofUrl: undefined,
      hasPaymentProof: Boolean(o.paymentProofUrl),
    }))

  const matchedBookings = allBookings
    .filter(
      (b) =>
        normalizePhone(b.phone) === normalizedPhone &&
        b.code.toUpperCase() === rawCode
    )
    .map((b) => ({
      id: b.id,
      code: b.code,
      createdAt: b.createdAt,
      fullName: maskName(b.fullName),
      phone: maskPhone(b.phone),
      serviceType: b.serviceType,
      category: b.category,
      visitDate: b.visitDate,
      metrics: b.metrics,
      note: '',
      status: b.status,
    }))

  return NextResponse.json(
    { orders: matchedOrders, bookings: matchedBookings, mode: 'guest' },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
