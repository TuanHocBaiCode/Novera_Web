import { NextResponse } from 'next/server'
import {
  createAdminSession,
  getAdminSession,
  getUserSession,
  SESSION_COOKIE,
  updateAdminPassword,
} from '@/lib/server-auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  const admin = await getAdminSession()
  if (admin) {
    return NextResponse.json({
      authenticated: true,
      role: 'admin',
      username: admin.username,
    })
  }

  const user = await getUserSession()
  if (user) {
    return NextResponse.json({
      authenticated: true,
      role: 'user',
      user,
    })
  }

  return NextResponse.json({ authenticated: false })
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
      secure: process.env.NODE_ENV === 'production',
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
