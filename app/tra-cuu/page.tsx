'use client'

import Link from 'next/link'
import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Phone,
  QrCode,
  Ruler,
  Search,
  ShoppingBag,
  XCircle,
} from 'lucide-react'
import SiteShell from '@/components/site-shell'
import PaymentProofUploader from '@/components/payment-proof-uploader'
import { formatVND } from '@/lib/data'
import type {
  BookingRecord,
  BookingStatus,
  OrderRecord,
  OrderStatus,
} from '@/lib/server-records'
import { useStore } from '@/lib/store'

const ORDER_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'moi', label: 'Đơn mới' },
  { key: 'da_lien_he', label: 'Đã liên hệ' },
  { key: 'da_coc', label: 'Đã đặt cọc' },
  { key: 'hoan_tat', label: 'Hoàn tất' },
]

const BOOKING_STEPS: { key: BookingStatus; label: string }[] = [
  { key: 'moi', label: 'Đã tiếp nhận' },
  { key: 'da_xac_nhan', label: 'Đã xác nhận' },
  { key: 'hoan_tat', label: 'Hoàn tất' },
]

function LookupContent() {
  const { siteContent } = useStore()
  const { brand } = siteContent
  const searchParams = useSearchParams()
  const initialQ = searchParams.get('q') || ''

  const [query, setQuery] = useState(initialQ)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const [orders, setOrders] = useState<OrderRecord[]>([])
  const [bookings, setBookings] = useState<BookingRecord[]>([])
  const [openQrId, setOpenQrId] = useState<string | null>(null)

  const performLookup = async (q: string) => {
    const trimmed = q.trim()
    if (!trimmed) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/lookup?q=${encodeURIComponent(trimmed)}`, {
        cache: 'no-store',
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Không thể tra cứu.')
        setOrders([])
        setBookings([])
        setSearched(false)
      } else {
        setOrders(data.orders || [])
        setBookings(data.bookings || [])
        setSearched(true)
      }
    } catch {
      setError('Lỗi kết nối máy chủ. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialQ) {
      performLookup(initialQ)
    }
  }, [initialQ])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    performLookup(query)
  }

  const buildVietQrUrl = (amount: number, transferInfo: string) => {
    const bank = encodeURIComponent(brand.bankId || 'MB')
    const acc = encodeURIComponent(brand.bankAccountNo || '0879557788')
    const info = encodeURIComponent(transferInfo)
    const accName = encodeURIComponent(
      brand.bankAccountName || 'NOVERA DESIGNER FASHION'
    )
    return `https://img.vietqr.io/image/${bank}-${acc}-compact2.png?amount=${amount}&addInfo=${info}&accountName=${accName}`
  }

  const hotlineHref = `tel:${brand.hotline.replace(/[^0-9+]/g, '')}`
  const totalFound = orders.length + bookings.length

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-primary font-semibold">
          <ClipboardList className="h-4 w-4" />
          <span>Tra Cứu Trực Tuyến • {brand.name}</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-foreground">
          Tra Cứu Đơn Hàng & Lịch Hẹn
        </h1>
        <p className="text-sm text-muted-foreground">
          Nhập <strong>Số điện thoại</strong> bạn đã dùng khi đặt hàng/đặt lịch
          (hoặc mã đơn <code className="font-mono">NV-...</code>, mã lịch{' '}
          <code className="font-mono">AT-...</code>) để kiểm tra tiến độ xử lý.
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="max-w-2xl mx-auto p-3 rounded-3xl bg-card border border-border shadow-sm flex flex-col sm:flex-row gap-2.5"
      >
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập SĐT (VD: 0912345678) hoặc mã NV-..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-7 py-3 rounded-2xl bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          <span>{loading ? 'Đang tìm...' : 'Tra cứu'}</span>
        </button>
      </form>

      {error && (
        <div className="max-w-2xl mx-auto p-4 rounded-2xl bg-burgundy/10 border border-burgundy/30 text-xs text-burgundy text-center font-medium">
          {error}
        </div>
      )}

      {/* Results */}
      {searched && totalFound === 0 && (
        <div className="max-w-2xl mx-auto p-10 rounded-3xl bg-card border border-border text-center space-y-3">
          <div className="font-serif text-2xl font-semibold text-foreground">
            Không tìm thấy đơn hàng hoặc lịch hẹn nào
          </div>
          <p className="text-sm text-muted-foreground">
            Vui lòng kiểm tra lại số điện thoại / mã đơn hoặc gọi trực tiếp{' '}
            <a
              href={hotlineHref}
              className="font-semibold text-burgundy hover:underline"
            >
              Hotline {brand.hotline}
            </a>{' '}
            để được hỗ trợ ngay.
          </p>
        </div>
      )}

      {/* ORDERS LIST */}
      {orders.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              Đơn Hàng Mua / Cho Thuê ({orders.length})
            </h2>
          </div>

          {orders.map((ord) => {
            const isCancelled = ord.status === 'huy'
            const stepIndex = ORDER_STEPS.findIndex((s) => s.key === ord.status)
            const canShowQr =
              ord.paymentMethod === 'vietqr' &&
              (ord.status === 'moi' || ord.status === 'da_lien_he')

            return (
              <div
                key={ord.id}
                className="p-6 rounded-3xl bg-card border border-border shadow-xs space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border/70">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-primary/12 text-primary font-mono text-xs font-bold">
                        {ord.code}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Đặt lúc {new Date(ord.createdAt).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-foreground">
                      Khách hàng: {ord.customerName} • {ord.phone}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      Tổng thanh toán
                    </div>
                    <div className="font-serif text-2xl font-bold text-primary">
                      {formatVND(ord.total)}
                    </div>
                  </div>
                </div>

                {/* Progress Stepper */}
                {isCancelled ? (
                  <div className="p-3.5 rounded-2xl bg-burgundy/10 border border-burgundy/25 text-xs text-burgundy font-semibold flex items-center gap-2">
                    <XCircle className="h-4 w-4 shrink-0" />
                    <span>
                      Đơn hàng này đã được hủy. Liên hệ {brand.hotline} nếu bạn
                      cần đặt lại.
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {ORDER_STEPS.map((st, idx) => {
                      const reached = idx <= stepIndex
                      return (
                        <div
                          key={st.key}
                          className={`p-3 rounded-2xl border text-xs flex items-center gap-2 ${
                            reached
                              ? 'border-primary/50 bg-primary/10 text-foreground font-semibold'
                              : 'border-border bg-background/50 text-muted-foreground'
                          }`}
                        >
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${
                              reached ? 'text-primary' : 'text-border'
                            }`}
                          />
                          <span>{st.label}</span>
                        </div>
                      )
                    })}
                  </div>
                )}

                {ord.rentalStartDate && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-xs font-medium">
                    <Calendar className="h-3.5 w-3.5 text-primary" />
                    <span>
                      Lịch thuê: <strong>{ord.rentalStartDate}</strong> →{' '}
                      <strong>{ord.rentalEndDate || '...'}</strong>
                      {ord.eventDate ? ` • Ngày tiệc: ${ord.eventDate}` : ''}
                    </span>
                  </div>
                )}

                {/* Items */}
                <div className="p-4 rounded-2xl bg-secondary/45 space-y-2 text-xs">
                  {ord.items.map((item, i) => (
                    <div key={i} className="flex justify-between gap-2">
                      <span>
                        <strong>{item.name}</strong> (
                        {item.mode === 'rent' ? 'Thuê' : 'Mua / May'} • Size{' '}
                        {item.size} × {item.quantity})
                      </span>
                      <span className="font-semibold shrink-0">
                        {formatVND(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                  {ord.promoCode && (
                    <div className="pt-2 border-t border-border/60 flex justify-between text-emerald-700 font-medium">
                      <span>Mã giảm giá ({ord.promoCode})</span>
                      <span>-{formatVND(ord.discountAmount)}</span>
                    </div>
                  )}
                </div>

                {/* VietQR toggle for unpaid VietQR orders */}
                {canShowQr && (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenQrId(openQrId === ord.id ? null : ord.id)
                      }
                      className="px-4 py-2 rounded-full bg-burgundy/10 text-burgundy hover:bg-burgundy hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      <span>
                        {openQrId === ord.id
                          ? 'Ẩn mã VietQR đặt cọc'
                          : `Hiện mã VietQR đặt cọc (${formatVND(ord.depositAmount)})`}
                      </span>
                    </button>

                    {openQrId === ord.id && (
                      <div className="p-4 rounded-2xl border border-primary/35 bg-background flex flex-col sm:flex-row items-center gap-5">
                        <img
                          src={buildVietQrUrl(
                            ord.depositAmount,
                            `${brand.name} ${ord.code}`
                          )}
                          alt="VietQR đặt cọc"
                          className="w-44 h-auto rounded-xl border border-border bg-white p-2"
                        />
                        <div className="text-xs space-y-1.5 text-muted-foreground">
                          <div className="font-semibold text-foreground text-sm">
                            Chuyển khoản đặt cọc giữ mẫu
                          </div>
                          <div>
                            Ngân hàng: <strong>{brand.bankId}</strong>
                          </div>
                          <div>
                            Số TK:{' '}
                            <strong className="font-mono text-foreground">
                              {brand.bankAccountNo}
                            </strong>
                          </div>
                          <div>
                            Chủ TK: <strong>{brand.bankAccountName}</strong>
                          </div>
                          <div>
                            Số tiền:{' '}
                            <strong className="text-burgundy">
                              {formatVND(ord.depositAmount)}
                            </strong>
                          </div>
                          <div>
                            Nội dung CK:{' '}
                            <strong className="font-mono text-primary">
                              {brand.name} {ord.code}
                            </strong>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {/* Payment Proof Receipt (view or upload) */}
                {!isCancelled &&
                  (ord.paymentMethod === 'vietqr' || ord.paymentProofUrl) && (
                    <PaymentProofUploader
                      orderId={ord.id}
                      orderCode={ord.code}
                      initialUrl={ord.paymentProofUrl}
                      onUploaded={(url) =>
                        setOrders((prev) =>
                          prev.map((item) =>
                            item.id === ord.id
                              ? { ...item, paymentProofUrl: url }
                              : item
                          )
                        )
                      }
                    />
                  )}
              </div>
            )
          })}
        </div>
      )}

      {/* BOOKINGS LIST */}
      {bookings.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <Ruler className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              Lịch Hẹn Atelier May Đo ({bookings.length})
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {bookings.map((bk) => {
              const isCancelled = bk.status === 'huy'
              const stepIdx = BOOKING_STEPS.findIndex((s) => s.key === bk.status)
              return (
                <div
                  key={bk.id}
                  className="p-5 rounded-3xl bg-card border border-border shadow-xs space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-border/70">
                    <span className="px-3 py-1 rounded-full bg-primary/12 text-primary font-mono text-xs font-bold">
                      {bk.code}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(bk.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>

                  {isCancelled ? (
                    <div className="text-xs text-burgundy font-semibold">
                      Lịch hẹn đã hủy
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5">
                      {BOOKING_STEPS.map((st, idx) => (
                        <div
                          key={st.key}
                          className={`px-2.5 py-2 rounded-xl border text-[11px] text-center font-semibold ${
                            idx <= stepIdx
                              ? 'border-primary/50 bg-primary/10 text-primary'
                              : 'border-border text-muted-foreground'
                          }`}
                        >
                          {st.label}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1 text-sm">
                    <div className="font-semibold">
                      {bk.serviceType} • {bk.category}
                    </div>
                    {bk.visitDate && (
                      <div className="text-xs text-primary font-semibold">
                        Ngày hẹn dự kiến: {bk.visitDate}
                      </div>
                    )}
                    <div className="p-3 rounded-xl bg-secondary/50 text-xs text-muted-foreground">
                      Số đo: Cao {bk.metrics.height}cm • Ngực {bk.metrics.bust}
                      cm • Eo {bk.metrics.waist}cm • Mông {bk.metrics.hip}cm
                      (Size <strong>{bk.metrics.recommendedSize}</strong>)
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Support Footer */}
      <div className="text-center pt-4">
        <a
          href={hotlineHref}
          className="inline-flex items-center gap-2 text-xs font-semibold text-burgundy hover:underline"
        >
          <Phone className="h-3.5 w-3.5" />
          <span>Cần hỗ trợ nhanh về đơn hàng? Gọi {brand.hotline}</span>
        </a>
        <span className="mx-3 text-border">|</span>
        <Link
          href="/san-pham"
          className="text-xs font-semibold text-primary hover:underline"
        >
          Xem thêm bộ sưu tập
        </Link>
      </div>
    </div>
  )
}

export default function LookupPage() {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <div className="max-w-5xl mx-auto px-6 py-20 text-center text-muted-foreground">
            Đang tải trang tra cứu...
          </div>
        }
      >
        <LookupContent />
      </Suspense>
    </SiteShell>
  )
}
