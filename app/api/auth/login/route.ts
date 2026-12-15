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
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })
    return response
  } catch (err) {
    console.error('[NOVERA Auth Login Error]', err)
    return NextResponse.json(
      {
        error:
          'Không thể kết nối cơ sở dữ liệu khi đăng nhập. Hãy kiểm tra đã chạy schema.sql trên Supabase và biến môi trường SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.',
      },
      { status: 500 }
    )
  }
}
