'use client'

import { useEffect, useState } from 'react'
import { Calendar, CheckCircle2, Loader2, Phone, Ruler, Sparkles } from 'lucide-react'
import SiteShell from '@/components/site-shell'
import AtelierMannequin, {
  BodyMetrics,
  recommendSize,
} from '@/components/atelier-mannequin'
import { useStore } from '@/lib/store'
import { sounds } from '@/lib/sound'

export default function AtelierPage() {
  const { siteContent, currentUser, soundEnabled } = useStore()
  const { brand, categories } = siteContent
  const hotlineHref = `tel:${brand.hotline.replace(/[^0-9+]/g, '')}`

  const [metrics, setMetrics] = useState<BodyMetrics>({
    height: 165,
    bust: 86,
    waist: 66,
    hip: 92,
  })
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')

  useEffect(() => {
    if (currentUser) {
      setFullName((prev) => prev || currentUser.fullName)
      setPhone((prev) => prev || currentUser.phone)
    }
  }, [currentUser])
  const [serviceType, setServiceType] = useState('May đo riêng')
  const [category, setCategory] = useState(categories[0]?.name || 'Áo Cưới')
  const [date, setDate] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [bookingCode, setBookingCode] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setSubmitError('')
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          serviceType,
          category,
          visitDate: date,
          metrics: {
            ...metrics,
            recommendedSize: recommendSize(metrics),
          },
          note,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data.error || 'Không thể gửi lịch hẹn.')
      } else {
        if (soundEnabled) sounds.playSuccess()
        setBookingCode(data.booking.code)
      }
    } catch {
      setSubmitError('Lỗi kết nối máy chủ. Vui lòng thử lại.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SiteShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-primary font-semibold">
            <Ruler className="h-4 w-4" />
            <span>{brand.name} Bespoke Atelier</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-foreground">
            May Đo Chuẩn Phom & Đặt Lịch Thử Đồ
          </h1>
          <p className="text-sm text-muted-foreground">
            Điều chỉnh số đo của bạn để xem mô phỏng trực tiếp trên bản vẽ CAD
            và gửi lịch hẹn đến showroom {brand.name} ({brand.address}).
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <AtelierMannequin metrics={metrics} onChange={setMetrics} />

            <div className="p-6 rounded-3xl bg-card border border-border space-y-4">
              <div className="text-xs uppercase tracking-widest font-bold text-primary">
                Điều chỉnh số đo (cm)
              </div>
              {[
                { key: 'height' as const, label: 'Chiều cao', min: 150, max: 195 },
                { key: 'bust' as const, label: 'Vòng ngực', min: 75, max: 115 },
                { key: 'waist' as const, label: 'Vòng eo', min: 55, max: 95 },
                { key: 'hip' as const, label: 'Vòng mông', min: 80, max: 118 },
              ].map((s) => (
                <div key={s.key} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span>{s.label}</span>
                    <span className="font-bold text-primary">
                      {metrics[s.key]} cm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    value={metrics[s.key]}
                    onChange={(e) =>
                      setMetrics({
                        ...metrics,
                        [s.key]: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#B68942] cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-card border border-border p-6 sm:p-8 shadow-sm">
            {bookingCode ? (
              <div className="py-12 text-center space-y-4">
                <div className="h-16 w-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <span className="inline-block px-3.5 py-1 rounded-full bg-primary/12 text-primary font-mono text-xs font-bold">
                  MÃ LỊCH HẸN: {bookingCode}
                </span>
                <h2 className="font-serif text-3xl font-semibold text-foreground">
                  Đã Tiếp Nhận Lịch Hẹn Atelier!
                </h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Cảm ơn <strong>{fullName}</strong>! Lịch hẹn đã được ghi nhận
                  tại {brand.name}. Chuyên viên sẽ gọi xác nhận
                  qua số <strong>{phone}</strong> cùng số đo gợi ý{' '}
                  <strong>Size {recommendSize(metrics)}</strong>.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <a
                    href={`/tra-cuu?q=${encodeURIComponent(phone)}`}
                    className="px-6 py-2.5 rounded-full border border-primary/50 bg-card hover:bg-secondary text-foreground text-xs uppercase tracking-widest font-semibold"
                  >
                    Tra cứu lịch hẹn
                  </a>
                  <button
                    type="button"
                    onClick={() => setBookingCode(null)}
                    className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold cursor-pointer"
                  >
                    Đặt thêm lịch khác
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-foreground">
                      Thông Tin Đặt Lịch Showroom
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {brand.address}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-burgundy/10 text-burgundy text-xs font-semibold">
                    {brand.promoText}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">
                      Họ và tên *
                    </label>
                    <input
                      required
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nguyễn Minh Anh"
                      className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">
                      Số điện thoại / Zalo *
                    </label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="09xx xxx xxx"
                      className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">
                      Nhu cầu dịch vụ
                    </label>
                    <select
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                    >
                      <option>May đo riêng</option>
                      <option>Thử & Thuê trang phục</option>
                      <option>Mua trang phục có sẵn</option>
                      <option>Combo Trang phục + Makeup + Chụp ảnh</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">
                      Dòng sản phẩm quan tâm
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Ngày dự kiến ghé showroom
                  </label>
                  <div className="relative">
                    <Calendar className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-secondary/60 border border-border text-xs space-y-1">
                  <div className="font-semibold text-primary flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Số đo đính kèm tự động từ bản vẽ CAD</span>
                  </div>
                  <div className="text-muted-foreground">
                    Cao {metrics.height}cm • Ngực {metrics.bust}cm • Eo{' '}
                    {metrics.waist}cm • Mông {metrics.hip}cm (Gợi ý: Size{' '}
                    <strong>{recommendSize(metrics)}</strong>)
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Ghi chú thêm
                  </label>
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ví dụ: Mình cần thử áo cưới công chúa và áo dài ăn hỏi màu đỏ..."
                    className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                {submitError && (
                  <div className="p-3 rounded-xl bg-burgundy/10 border border-burgundy/30 text-xs text-burgundy">
                    {submitError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <a
                    href={hotlineHref}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-burgundy hover:underline"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Cần tư vấn gấp? Gọi {brand.hotline}</span>
                  </a>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-8 py-3.5 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-[0.18em] font-semibold shadow-md cursor-pointer inline-flex items-center gap-2 disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>
                      {submitting ? 'Đang gửi...' : 'Xác nhận đặt lịch hẹn'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </SiteShell>
  )
}
