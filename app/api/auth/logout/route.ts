import { NextResponse } from 'next/server'
import { SESSION_COOKIE, USER_SESSION_COOKIE } from '@/lib/server-auth'

export async function POST() {
  const response = NextResponse.json({ ok: true })
  const clearOpts = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  }
  response.cookies.set(SESSION_COOKIE, '', clearOpts)
  response.cookies.set(USER_SESSION_COOKIE, '', clearOpts)
  return response
}
