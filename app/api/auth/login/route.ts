import { NextResponse } from 'next/server'
import {
  createAdminSession,
  SESSION_COOKIE,
  verifyAdminCredentials,
} from '@/lib/server-auth'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const username = String(body?.username || '')
    const password = String(body?.password || '')

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Vui lòng nhập tên đăng nhập và mật khẩu.' },
        { status: 400 }
      )
    }

    const ok = await verifyAdminCredentials(username, password)
    if (!ok) {
      return NextResponse.json(
        { error: 'Sai tên đăng nhập hoặc mật khẩu.' },
        { status: 401 }
      )
    }

    const token = await createAdminSession(username)
    const response = NextResponse.json({ ok: true, username })
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })
    return response
  } catch {
    return NextResponse.json(
      { error: 'Không thể xử lý đăng nhập.' },
      { status: 500 }
    )
  }
}
