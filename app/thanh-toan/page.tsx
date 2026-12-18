'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  QrCode,
  Tag,
} from 'lucide-react'
import SiteShell from '@/components/site-shell'
import PaymentProofUploader from '@/components/payment-proof-uploader'
import { formatVND } from '@/lib/data'
import { useStore } from '@/lib/store'
import { sounds } from '@/lib/sound'

interface CompletedOrder {
  id: string
  code: string
  customerName: string
  phone: string
  paymentMethod: 'showroom' | 'vietqr'
  total: number
  depositAmount: number
  rentalStartDate?: string
  rentalEndDate?: string
}

export default function CheckoutPage() {
  const { siteContent, currentUser, cart, clearCart, soundEnabled } = useStore()
  const { brand } = siteContent

  const hasRentalItems = cart.some((item) => item.mode === 'rent')

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  useEffect(() => {
    if (currentUser) {
      setName((prev) => prev || currentUser.fullName)
      setPhone((prev) => prev || currentUser.phone)
    }
  }, [currentUser])
  const [address, setAddress] = useState('')
  const [rentalStartDate, setRentalStartDate] = useState('')
  const [rentalEndDate, setRentalEndDate] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'showroom' | 'vietqr'>(
    'vietqr'
  )

  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string
    percent: number
  } | null>(null)
  const [promoError, setPromoError] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(
    null
  )
  const [copiedAcc, setCopiedAcc] = useState(false)

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const discountPercent = appliedPromo?.percent || 0
  const discountAmount = Math.round((subtotal * discountPercent) / 100)
  const total = Math.max(0, subtotal - discountAmount)
  const depositPercent = brand.depositPercent || 30
  const depositAmount = Math.round((total * depositPercent) / 100)

  const [checkingPromo, setCheckingPromo] = useState(false)

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase()
    if (!code) return
    setCheckingPromo(true)
    setPromoError('')
    try {
      const res = await fetch('/api/promo/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      const data = await res.json()
      if (!res.ok) {
        setAppliedPromo(null)
        setPromoError(
          data.error || 'Mã khuyến mãi không hợp lệ hoặc đã hết hạn.'
        )
      } else {
        setAppliedPromo({ code: data.code, percent: data.percent })
        setPromoError('')
        if (soundEnabled) sounds.playSuccess()
      }
    } catch {
      setPromoError('Không thể kiểm tra mã. Vui lòng thử lại.')
    } finally {
      setCheckingPromo(false)
    }
  }

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (cart.length === 0) return
    setSubmitting(true)
    setSubmitError('')

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          phone,
          address,
          paymentMethod,
          rentalStartDate: hasRentalItems ? rentalStartDate : undefined,
          rentalEndDate: hasRentalItems ? rentalEndDate : undefined,
          eventDate: eventDate || undefined,
          items: cart.map((i) => ({
            id: i.id,
            name: i.name,
            price: i.price,
            mode: i.mode,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
          subtotal,
          promoCode: appliedPromo?.code || null,
          discountPercent,
          discountAmount,
          total,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data.error || 'Không thể gửi đơn hàng.')
      } else {
        if (soundEnabled) sounds.playSuccess()
        clearCart()
        setCompletedOrder({
          id: data.order.id,
          code: data.order.code,
          customerName: name,
          phone,
          paymentMethod,
          total,
          depositAmount: data.order.depositAmount,
          rentalStartDate: data.order.rentalStartDate,
          rentalEndDate: data.order.rentalEndDate,
        })
      }
    } catch {
      setSubmitError('Lỗi kết nối máy chủ. Vui lòng thử lại.')
    } finally {
      setSubmitting(false)
    }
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

  return (
    <SiteShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {completedOrder ? (
          <div className="rounded-3xl bg-card border border-border p-8 sm:p-10 text-center space-y-6 shadow-sm">
            <div className="h-16 w-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="space-y-2">
              <span className="inline-block px-3.5 py-1 rounded-full bg-primary/12 text-primary font-mono text-xs font-bold">
                MÃ ĐƠN: {completedOrder.code}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
                Đặt Hàng / Đặt Thuê Thành Công!
              </h1>
              <p className="text-sm text-muted-foreground max-w-lg mx-auto">
                Cảm ơn <strong>{completedOrder.customerName}</strong> đã tin
                chọn <strong>{brand.name}</strong>. Đơn của bạn đã được ghi nhận
                — nhân viên sẽ gọi xác nhận qua số{' '}
                <strong>{completedOrder.phone}</strong> (Hotline{' '}
                {brand.hotline}).
              </p>
            </div>

            {completedOrder.rentalStartDate && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-xs text-foreground">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                <span>
                  Lịch thuê: <strong>{completedOrder.rentalStartDate}</strong> →{' '}
                  <strong>{completedOrder.rentalEndDate || 'Chưa chọn'}</strong>
                </span>
              </div>
            )}

            {/* VietQR Deposit Card */}
            {completedOrder.paymentMethod === 'vietqr' && (
              <div className="max-w-md mx-auto rounded-3xl border border-primary/40 bg-background/80 p-6 space-y-4 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-widest font-bold text-primary flex items-center gap-1.5">
                    <QrCode className="h-4 w-4" />
                    <span>Quét VietQR Đặt Cọc ({depositPercent}%)</span>
                  </span>
                  <span className="text-sm font-bold text-burgundy">
                    {formatVND(completedOrder.depositAmount)}
                  </span>
                </div>

                <div className="rounded-2xl overflow-hidden bg-white border border-border p-3 flex justify-center">
                  <img
                    src={buildVietQrUrl(
                      completedOrder.depositAmount,
                      `${brand.name} ${completedOrder.code}`
                    )}
                    alt="Mã VietQR chuyển khoản đặt cọc"
                    className="w-60 h-auto object-contain"
                  />
                </div>

                <div className="text-xs space-y-1.5 text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Ngân hàng:</span>
                    <strong className="text-foreground">{brand.bankId}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Số tài khoản:</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard
                          ?.writeText(brand.bankAccountNo)
                          .catch(() => {})
                        setCopiedAcc(true)
                        setTimeout(() => setCopiedAcc(false), 2000)
                      }}
                      className="inline-flex items-center gap-1 font-mono font-bold text-foreground hover:text-primary cursor-pointer"
                    >
                      <span>{brand.bankAccountNo}</span>
                      {copiedAcc ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="flex justify-between">
                    <span>Chủ tài khoản:</span>
                    <strong className="text-foreground">
                      {brand.bankAccountName}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Nội dung CK:</span>
                    <strong className="font-mono text-primary">
                      {brand.name} {completedOrder.code}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {/* Upload Payment Proof Receipt */}
            <div className="max-w-md mx-auto">
              <PaymentProofUploader
                orderId={completedOrder.id}
                orderCode={completedOrder.code}
              />
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href={`/tra-cuu?phone=${encodeURIComponent(completedOrder.phone)}&code=${encodeURIComponent(completedOrder.code)}`}
                className="inline-block px-7 py-3 rounded-full border border-primary/50 bg-card hover:bg-secondary text-foreground text-xs uppercase tracking-widest font-semibold"
              >
                Tra cứu trạng thái đơn
              </Link>
              <Link
                href="/san-pham"
                className="inline-block px-7 py-3 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold"
              >
                Tiếp tục khám phá
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleOrder}
              className="lg:col-span-7 rounded-3xl bg-card border border-border p-6 sm:p-8 space-y-5"
            >
              <h1 className="font-serif text-3xl font-semibold text-foreground">
                Thông Tin Đặt Hàng / Đặt Thuê
              </h1>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Họ và tên *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nhập họ tên của bạn"
                    className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">
                    Số điện thoại / Zalo *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09xx xxx xxx"
                    className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Rental Dates (shown when cart has rental items) */}
              {hasRentalItems && (
                <div className="p-4 rounded-2xl bg-secondary/60 border border-primary/30 space-y-3">
                  <div className="text-xs uppercase tracking-wider font-bold text-primary flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    <span>Lịch Nhận & Trả Trang Phục Thuê</span>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold">
                        Ngày nhận đồ *
                      </label>
                      <input
                        required
                        type="date"
                        value={rentalStartDate}
                        onChange={(e) => setRentalStartDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-card border border-border text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold">
                        Ngày trả đồ *
                      </label>
                      <input
                        required
                        type="date"
                        value={rentalEndDate}
                        onChange={(e) => setRentalEndDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-card border border-border text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold">
                        Ngày tiệc / chụp
                      </label>
                      <input
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-card border border-border text-xs"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    * Giá thuê đã bao gồm chỉnh sửa phom miễn phí và giặt hấp
                    chuyên nghiệp sau khi trả đồ.
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">
                  Địa chỉ nhận hoặc ghi chú lịch ghé showroom *
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={`Địa chỉ giao hàng hoặc ghi chú đến thử tại ${brand.address}...`}
                  className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                />
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold">
                  Phương thức thanh toán
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('vietqr')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'vietqr'
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                      <QrCode className="h-4 w-4 text-primary" />
                      <span>Chuyển khoản VietQR</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Đặt cọc giữ mẫu {depositPercent}% ({formatVND(depositAmount)}
                      ) qua mã QR ngân hàng.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('showroom')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'showroom'
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                      <Building2 className="h-4 w-4 text-primary" />
                      <span>Thanh toán tại Showroom</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Thanh toán trực tiếp bằng tiền mặt / chuyển khoản khi đến
                      thử đồ.
                    </p>
                  </button>
                </div>
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-burgundy/10 border border-burgundy/30 text-xs text-burgundy">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={cart.length === 0 || submitting}
                className="w-full py-3.5 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-[0.18em] font-semibold disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {submitting
                    ? 'Đang gửi đơn hàng...'
                    : `Xác nhận đơn • ${formatVND(total)}`}
                </span>
              </button>
            </form>

            {/* Summary + Live Promo Codes */}
            <div className="lg:col-span-5 rounded-3xl bg-card border border-border p-6 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Tóm Tắt Giỏ Trang Phục
              </h2>

              {cart.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Giỏ hàng trống.{' '}
                  <Link href="/san-pham" className="text-primary underline">
                    Chọn trang phục ngay
                  </Link>
                </p>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={`${item.id}-${item.mode}-${item.size}`}
                      className="flex justify-between gap-3 text-sm pb-3 border-b border-border/60"
                    >
                      <div>
                        <div className="font-semibold text-foreground">
                          {item.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {item.mode === 'rent' ? 'Thuê' : 'Mua / May'} • Size{' '}
                          {item.size} × {item.quantity}
                        </div>
                      </div>
                      <div className="font-semibold text-primary shrink-0">
                        {formatVND(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2 pt-2">
                <label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                  <Tag className="h-3.5 w-3.5 text-primary" />
                  <span>Mã khách hàng (nếu có)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Nhập mã giảm giá của bạn"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-background border border-border text-xs uppercase focus:outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    disabled={checkingPromo}
                    onClick={handleApplyPromo}
                    className="px-4 py-2 rounded-xl bg-burgundy text-burgundy-foreground text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {checkingPromo ? '...' : 'Áp dụng'}
                  </button>
                </div>
                {promoError && (
                  <p className="text-[11px] text-burgundy">{promoError}</p>
                )}
                {appliedPromo && (
                  <p className="text-[11px] text-emerald-600 font-medium">
                    Đã áp dụng mã {appliedPromo.code} (-{appliedPromo.percent}
                    %)!
                  </p>
                )}
              </div>

              <div className="space-y-2 pt-3 border-t border-border text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Tạm tính</span>
                  <span>{formatVND(subtotal)}</span>
                </div>
                {discountAmount > 0 && appliedPromo && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Ưu đãi ({appliedPromo.code})</span>
                    <span>-{formatVND(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline pt-2 border-t border-border">
                  <span className="font-semibold">Tổng cộng</span>
                  <span className="font-serif text-2xl font-bold text-primary">
                    {formatVND(total)}
                  </span>
                </div>
                {paymentMethod === 'vietqr' && total > 0 && (
                  <div className="flex justify-between text-xs text-burgundy font-medium">
                    <span>Đặt cọc giữ mẫu ({depositPercent}%)</span>
                    <span>{formatVND(depositAmount)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </SiteShell>
  )
}
