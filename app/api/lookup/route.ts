import { NextResponse } from 'next/server'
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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const rawQuery = (searchParams.get('q') || searchParams.get('phone') || '').trim()

  if (!rawQuery) {
    return NextResponse.json(
      { error: 'Vui lòng nhập số điện thoại hoặc mã đơn hàng.' },
      { status: 400 }
    )
  }

  const normalizedPhone = normalizePhone(rawQuery)
  const upperCode = rawQuery.toUpperCase()
  const isCodeLookup = upperCode.startsWith('NV-') || upperCode.startsWith('AT-')

  if (!isCodeLookup && normalizedPhone.length < 8) {
    return NextResponse.json(
      {
        error:
          'Vui lòng nhập đầy đủ số điện thoại (tối thiểu 8 chữ số) hoặc mã đơn (NV-..., AT-...).',
      },
      { status: 400 }
    )
  }

  const [allOrders, allBookings] = await Promise.all([
    readOrders(),
    readBookings(),
  ])

  const matchedOrders = allOrders
    .filter((o) => {
      if (isCodeLookup) return o.code.toUpperCase() === upperCode
      return normalizePhone(o.phone) === normalizedPhone
    })
    .map((o) => ({
      id: o.id,
      code: o.code,
      createdAt: o.createdAt,
      customerName: o.customerName,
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
      paymentProofUrl: o.paymentProofUrl,
      paymentProofUploadedAt: o.paymentProofUploadedAt,
    }))

  const matchedBookings = allBookings
    .filter((b) => {
      if (isCodeLookup) return b.code.toUpperCase() === upperCode
      return normalizePhone(b.phone) === normalizedPhone
    })
    .map((b) => ({
      id: b.id,
      code: b.code,
      createdAt: b.createdAt,
      fullName: b.fullName,
      phone: maskPhone(b.phone),
      serviceType: b.serviceType,
      category: b.category,
      visitDate: b.visitDate,
      metrics: b.metrics,
      note: '',
      status: b.status,
    }))

  return NextResponse.json(
    {
      orders: matchedOrders,
      bookings: matchedBookings,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
