import { NextResponse } from 'next/server'
import { checkRateLimit, getClientIp } from '@/lib/security'
import { readSiteContent } from '@/lib/server-content'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request)
    const rl = checkRateLimit(`promo:${ip}`, 10, 10 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Bạn đã thử mã quá nhiều lần. Vui lòng thử lại sau.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const input = String(body?.code || '')
      .trim()
      .toUpperCase()

    if (!input) {
      return NextResponse.json(
        { error: 'Vui lòng nhập mã khuyến mãi.' },
        { status: 400 }
      )
    }

    const content = await readSiteContent()
    const match = content.promoCodes.find(
      (p) => p.active && p.code.toUpperCase() === input
    )

    if (!match) {
      return NextResponse.json(
        { error: 'Mã khuyến mãi không hợp lệ hoặc đã hết hạn.' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      ok: true,
      code: match.code,
      percent: match.percent,
      label: match.label,
    })
  } catch {
    return NextResponse.json(
      { error: 'Không thể kiểm tra mã khuyến mãi.' },
      { status: 500 }
    )
  }
}
