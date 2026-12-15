'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowLeft, Loader2, Lock, User } from 'lucide-react'
import { useStore } from '@/lib/store'

export default function LoginPage() {
  const router = useRouter()
  const { siteContent, refreshAuth } = useStore()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Đăng nhập thất bại.')
      } else {
        await refreshAuth()
        if (data.role === 'admin') {
          router.push('/admin')
        } else {
          router.push('/')
        }
      }
    } catch {
      setError('Không thể kết nối máy chủ.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-secondary/70 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay về trang chủ {siteContent.brand.name}</span>
        </Link>

        <div className="rounded-3xl bg-card border border-border shadow-xl p-8 space-y-6">
          <div className="text-center space-y-2.5">
            <div className="h-14 w-14 mx-auto rounded-full overflow-hidden border border-primary/60 bg-[#1B1612] shadow-sm">
              <img
                src="/images/novera-logo.jpg"
                alt={siteContent.brand.name}
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-foreground">
              Đăng Nhập {siteContent.brand.name}
            </h1>
            <p className="text-xs text-muted-foreground">
              Đăng nhập để theo dõi đơn hàng, lịch hẹn thử đồ và nhận ưu đãi
              thành viên.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Số điện thoại hoặc Email
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Nhập SĐT hoặc Email"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-burgundy/10 border border-burgundy/30 text-xs text-burgundy font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loading ? 'Đang đăng nhập...' : 'Đăng nhập'}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-border/70 text-center text-xs text-muted-foreground">
            Chưa có tài khoản thành viên?{' '}
            <Link
              href="/dang-ky"
              className="font-semibold text-primary hover:underline"
            >
              Đăng ký ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
