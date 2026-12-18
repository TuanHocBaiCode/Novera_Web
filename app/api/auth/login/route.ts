import { NextResponse } from 'next/server'
import { checkRateLimit, getClientIp } from '@/lib/security'
import {
  createAdminSession,
  createUserSession,
  SESSION_COOKIE,
  USER_SESSION_COOKIE,
  verifyAdminCredentials,
  verifyCustomerCredentials,
} from '@/lib/server-auth'

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request)
    const body = await request.json()
    const identifier = String(body?.identifier || body?.username || '').trim()
    const password = String(body?.password || '')

    if (!identifier || !password) {
      return NextResponse.json(
        { error: 'Vui lòng nhập tài khoản (SĐT/Email) và mật khẩu.' },
        { status: 400 }
      )
    }

    // Rate limit: max 5 login attempts per 15 minutes per IP + identifier
    const rl = checkRateLimit(
      `login:${ip}:${identifier.toLowerCase()}`,
      5,
      15 * 60 * 1000
    )
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: `Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau ${Math.ceil(rl.retryAfterSec / 60)} phút.`,
        },
        { status: 429 }
      )
    }

    const cookieOpts = {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    }

    // 1. Check Admin credentials first
    const isAdminOk = await verifyAdminCredentials(identifier, password)
    if (isAdminOk) {
      const token = await createAdminSession(identifier)
      const response = NextResponse.json({
        ok: true,
        role: 'admin',
        username: identifier,
      })
      response.cookies.set(SESSION_COOKIE, token, cookieOpts)
      response.cookies.set(USER_SESSION_COOKIE, '', { ...cookieOpts, maxAge: 0 })
      return response
    }

    // 2. Otherwise check Customer credentials (phone or email)
    const customer = await verifyCustomerCredentials(identifier, password)
    if (customer) {
      const token = await createUserSession(customer.id)
      const response = NextResponse.json({
        ok: true,
        role: 'user',
        user: customer,
      })
      response.cookies.set(USER_SESSION_COOKIE, token, cookieOpts)
      response.cookies.set(SESSION_COOKIE, '', { ...cookieOpts, maxAge: 0 })
      return response
    }

    return NextResponse.json(
      { error: 'Sai tài khoản hoặc mật khẩu.' },
      { status: 401 }
    )
  } catch (err) {
    console.error('[NOVERA Auth Login Error]', err)
    return NextResponse.json(
      { error: 'Không thể xử lý đăng nhập lúc này. Vui lòng thử lại.' },
      { status: 500 }
    )
  }
}
