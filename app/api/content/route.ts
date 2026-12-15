import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/server-auth'
import {
  readSiteContent,
  resetSiteContent,
  writeSiteContent,
} from '@/lib/server-content'
import { SiteContent } from '@/lib/content-types'

export const dynamic = 'force-dynamic'

export async function GET() {
  const [content, session] = await Promise.all([
    readSiteContent(),
    getAdminSession(),
  ])
  if (!session) {
    const publicContent: SiteContent = {
      ...content,
      promoCodes: [],
      brand: {
        ...content.brand,
        telegramBotToken: '',
        telegramChatId: '',
      },
    }
    return NextResponse.json(publicContent, {
      headers: { 'Cache-Control': 'no-store' },
    })
  }
  return NextResponse.json(content, {
    headers: { 'Cache-Control': 'no-store' },
  })
}

export async function PUT(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json(
      { error: 'Bạn cần đăng nhập tài khoản Admin để lưu thay đổi.' },
      { status: 401 }
    )
  }

  try {
    const body = (await request.json()) as SiteContent
    if (!body || !body.brand || !Array.isArray(body.products)) {
      return NextResponse.json(
        { error: 'Dữ liệu nội dung không hợp lệ.' },
        { status: 400 }
      )
    }
    await writeSiteContent(body)
    return NextResponse.json({ ok: true, content: body })
  } catch {
    return NextResponse.json(
      { error: 'Lỗi khi lưu nội dung website.' },
      { status: 500 }
    )
  }
}

export async function DELETE() {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }
  const content = await resetSiteContent()
  return NextResponse.json({ ok: true, content })
}
