import { NextResponse } from 'next/server'
import { checkRateLimit, getClientIp } from '@/lib/security'
import {
  createUserSession,
  registerCustomer,
  SESSION_COOKIE,
  USER_SESSION_COOKIE,
} from '@/lib/server-auth'

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request)
    const rl = checkRateLimit(`register:${ip}`, 5, 30 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error:
            'Bạn đã đăng ký quá nhiều lần. Vui lòng thử lại sau ít phút.',
        },
        { status: 429 }
      )
    }

    const body = await request.json()
    const result = await registerCustomer({
      fullName: String(body?.fullName || ''),
      phone: String(body?.phone || ''),
      email: String(body?.email || ''),
      password: String(body?.password || ''),
    })

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    const token = await createUserSession(result.user.id)
    const cookieOpts = {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    }

    const response = NextResponse.json({
      ok: true,
      role: 'user',
      user: result.user,
    })
    response.cookies.set(USER_SESSION_COOKIE, token, cookieOpts)
    response.cookies.set(SESSION_COOKIE, '', { ...cookieOpts, maxAge: 0 })
    return response
  } catch (err) {
    console.error('[NOVERA Auth Register Error]', err)
    return NextResponse.json(
      { error: 'Không thể đăng ký tài khoản lúc này.' },
      { status: 500 }
    )
  }
}
