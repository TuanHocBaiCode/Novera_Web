import { NextResponse } from 'next/server'
import {
  createAdminSession,
  getAdminSession,
  SESSION_COOKIE,
  updateAdminPassword,
} from '@/lib/server-auth'

export async function GET() {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ authenticated: false })
  }
  return NextResponse.json({ authenticated: true, username: session.username })
}

export async function PATCH(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const newUsername = String(body?.username || session.username).trim()
    const newPassword = String(body?.password || '')
    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: 'Mật khẩu mới cần tối thiểu 6 ký tự.' },
        { status: 400 }
      )
    }

    await updateAdminPassword(newUsername, newPassword)
    const token = await createAdminSession(newUsername)
    const response = NextResponse.json({ ok: true, username: newUsername })
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })
    return response
  } catch {
    return NextResponse.json(
      { error: 'Không thể cập nhật tài khoản.' },
      { status: 500 }
    )
  }
}
