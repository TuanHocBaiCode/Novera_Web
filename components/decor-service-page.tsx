'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Phone,
  Sparkles,
} from 'lucide-react'
import SiteShell from '@/components/site-shell'
import { DecorPackage } from '@/lib/content-types'
import { useStore } from '@/lib/store'
import { sounds } from '@/lib/sound'

interface DecorServicePageProps {
  eyebrow: string
  title: string
  subtitle: string
  heroImage: string
  serviceLabel: string
  packages: DecorPackage[]
  tones: { name: string; swatch: string }[]
  otherLinks: { label: string; href: string }[]
}

const STEPS = [
  {
    num: '01',
    title: 'Khảo sát & Chọn tông màu',
    desc: 'Lắng nghe mong muốn, đo đạc không gian thực tế hoặc nhận ảnh không gian để tư vấn concept hài hòa nhất.',
  },
  {
    num: '02',
    title: 'Duyệt mẫu & Báo giá minh bạch',
    desc: 'Gửi bản phác thảo bố cục, bảng màu hoa – lụa và báo giá trọn gói không phát sinh chi phí ẩn.',
  },
  {
    num: '03',
    title: 'Thi công tỉ mỉ đúng tiến độ',
    desc: 'Đội ngũ nghệ nhân NOVERA hoàn thiện trước giờ lễ, đảm bảo từng bông hoa và nếp lụa căng mịn hoàn hảo.',
  },
  {
    num: '04',
    title: 'Bàn giao & Thu dọn gọn gàng',
    desc: 'Đồng hành hỗ trợ trong ngày lễ và thu dọn sạch sẽ sau khi sự kiện kết thúc.',
  },
]

export default function DecorServicePage({
  eyebrow,
  title,
  subtitle,
  heroImage,
  serviceLabel,
  packages,
  tones,
  otherLinks,
}: DecorServicePageProps) {
  const { siteContent, currentUser, soundEnabled } = useStore()
  const { brand } = siteContent
  const hotlineHref = `tel:${brand.hotline.replace(/[^0-9+]/g, '')}`

  const [selectedPkg, setSelectedPkg] = useState(
    packages[0]?.name || serviceLabel
  )
  const [selectedTone, setSelectedTone] = useState(tones[0]?.name || '')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [location, setLocation] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [bookingCode, setBookingCode] = useState<string | null>(null)

  useEffect(() => {
    if (currentUser) {
      setFullName((prev) => prev || currentUser.fullName)
      setPhone((prev) => prev || currentUser.phone)
    }
  }, [currentUser])

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          serviceType: serviceLabel,
          category: selectedPkg,
          visitDate: eventDate,
          metrics: {
            height: 0,
            bust: 0,
            waist: 0,
            hip: 0,
            recommendedSize: selectedTone || 'Tư vấn trực tiếp',
          },
          note: [
            selectedTone ? `Tông màu: ${selectedTone}` : '',
            location ? `Địa điểm: ${location}` : '',
            note,
          ]
            .filter(Boolean)
            .join(' | '),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Không thể gửi yêu cầu tư vấn.')
      } else {
        if (soundEnabled) sounds.playSuccess()
        setBookingCode(data.booking.code)
      }
    } catch {
      setError('Lỗi kết nối máy chủ. Vui lòng thử lại.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SiteShell>
      {/* HERO */}
      <section className="bg-gradient-to-br from-background via-card to-secondary/70 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card border border-primary/35 text-[11px] uppercase tracking-[0.2em] text-primary font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{eyebrow}</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-foreground leading-tight">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {subtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#dat-lich-decor"
                className="px-7 py-3.5 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-2 shadow-md transition-colors"
              >
                <span>Nhận báo giá & Đặt lịch</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={brand.zaloUrl}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3.5 rounded-full bg-card hover:bg-secondary border border-primary/40 text-foreground text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-primary" />
                <span>Tư vấn Zalo</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden border-2 border-primary/30 bg-card shadow-xl">
              <img
                src={heroImage}
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-20">
        {/* TONE PALETTES */}
        <section className="space-y-5">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="text-xs uppercase tracking-[0.25em] text-primary font-semibold">
              Bảng Màu Được Yêu Thích Nhất 2026
            </div>
            <h2 className="font-serif text-3xl font-semibold text-foreground">
              Tông Màu Trang Trí Tươi Sáng & Sang Trọng
            </h2>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {tones.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => {
                  setSelectedTone(t.name)
                  document
                    .getElementById('dat-lich-decor')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }}
                className={`px-4 py-2.5 rounded-full border text-xs font-semibold inline-flex items-center gap-2.5 transition-all cursor-pointer ${
                  selectedTone === t.name
                    ? 'border-primary bg-primary/10 text-primary shadow-xs'
                    : 'border-border bg-card text-foreground/85 hover:border-primary'
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: t.swatch }}
                />
                <span>{t.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* PACKAGES */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="text-xs uppercase tracking-[0.25em] text-primary font-semibold">
              Các Gói Dịch Vụ Trọn Gói
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
              Lựa Chọn Phù Hợp Ngân Sách & Không Gian
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`rounded-3xl overflow-hidden border flex flex-col justify-between transition-all ${
                  pkg.featured
                    ? 'bg-gradient-to-b from-card to-secondary/60 border-primary shadow-xl'
                    : 'bg-card border-border shadow-xs hover:border-primary/50'
                }`}
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-secondary relative">
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-semibold ${
                        pkg.featured
                          ? 'bg-burgundy text-burgundy-foreground'
                          : 'bg-card/90 text-primary border border-border'
                      }`}
                    >
                      {pkg.tag}
                    </span>
                  </div>

                  <div className="p-6 space-y-3">
                    <h3 className="font-serif text-2xl font-semibold text-foreground">
                      {pkg.name}
                    </h3>
                    <div className="font-serif text-2xl font-bold text-primary">
                      {pkg.priceFrom}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {pkg.summary}
                    </p>
                    <ul className="space-y-2 pt-2 border-t border-border/70 text-xs text-foreground/85">
                      {pkg.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPkg(pkg.name)
                      document
                        .getElementById('dat-lich-decor')
                        ?.scrollIntoView({ behavior: 'smooth' })
                    }}
                    className={`w-full py-3 rounded-full text-xs uppercase tracking-widest font-semibold transition-colors cursor-pointer ${
                      pkg.featured
                        ? 'bg-primary hover:bg-accent text-primary-foreground'
                        : 'bg-secondary hover:bg-primary hover:text-primary-foreground text-foreground'
                    }`}
                  >
                    Chọn gói này
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4 STEPS */}
        <section className="space-y-8">
          <div className="text-center space-y-2">
            <div className="text-xs uppercase tracking-[0.25em] text-primary font-semibold">
              Quy Trình Thi Công Chuyên Nghiệp
            </div>
            <h2 className="font-serif text-3xl font-semibold text-foreground">
              4 Bước Hoàn Thiện Không Gian Trong Mơ
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((st) => (
              <div
                key={st.num}
                className="p-6 rounded-3xl bg-card border border-border space-y-2"
              >
                <div className="font-serif text-3xl font-bold text-primary">
                  {st.num}
                </div>
                <h3 className="font-semibold text-sm text-foreground">
                  {st.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* LIVE BOOKING FORM */}
        <section
          id="dat-lich-decor"
          className="rounded-3xl bg-card border border-border p-6 sm:p-10 shadow-sm max-w-4xl mx-auto"
        >
          {bookingCode ? (
            <div className="py-8 text-center space-y-4">
              <div className="h-16 w-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-primary/12 text-primary font-mono text-xs font-bold">
                MÃ YÊU CẦU: {bookingCode}
              </span>
              <h3 className="font-serif text-3xl font-semibold text-foreground">
                Đã Nhận Yêu Cầu Tư Vấn Trang Trí!
              </h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Cảm ơn <strong>{fullName}</strong>! Đội ngũ thiết kế{' '}
                {brand.name} sẽ liên hệ số <strong>{phone}</strong> để gửi mẫu
                và báo giá chi tiết cho gói <strong>{selectedPkg}</strong>.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href={`/tra-cuu?q=${encodeURIComponent(phone)}`}
                  className="px-6 py-2.5 rounded-full border border-primary/50 text-xs uppercase tracking-widest font-semibold"
                >
                  Tra cứu yêu cầu
                </Link>
                <button
                  type="button"
                  onClick={() => setBookingCode(null)}
                  className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold cursor-pointer"
                >
                  Gửi thêm yêu cầu khác
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBook} className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border">
                <div>
                  <h2 className="font-serif text-3xl font-semibold text-foreground">
                    Đăng Ký Tư Vấn & Giữ Lịch {serviceLabel}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Giảm thêm ưu đãi khi kết hợp cùng Áo cưới, Áo dài, Vest &
                    Makeup tại {brand.name}.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-burgundy/10 text-burgundy text-xs font-semibold">
                  {brand.promoText}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Họ và tên *</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Minh Anh"
                    className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">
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

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Gói quan tâm</label>
                  <select
                    value={selectedPkg}
                    onChange={(e) => setSelectedPkg(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm"
                  >
                    {packages.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Tông màu ưa thích</label>
                  <select
                    value={selectedTone}
                    onChange={(e) => setSelectedTone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm"
                  >
                    {tones.map((t) => (
                      <option key={t.name} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Ngày tổ chức</label>
                  <div className="relative">
                    <Calendar className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">
                  Địa điểm tổ chức (tư gia / nhà hàng / khu vực)
                </label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="VD: Phường Bắc Gia Nghĩa, Lâm Đồng..."
                  className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">
                  Ghi chú thêm (số bàn, yêu cầu hoa tươi, kết hợp áo dài/makeup...)
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Mô tả ngắn mong muốn của bạn..."
                  className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-burgundy/10 border border-burgundy/30 text-xs text-burgundy">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <a
                  href={hotlineHref}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-burgundy hover:underline"
                >
                  <Phone className="h-4 w-4" />
                  <span>Gọi nhanh: {brand.hotline}</span>
                </a>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3.5 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-[0.18em] font-semibold shadow-md inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {submitting ? 'Đang gửi...' : 'Gửi yêu cầu tư vấn'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </section>

        {/* RELATED SERVICES */}
        <section className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <span className="text-xs text-muted-foreground">
            Khám phá thêm tại {brand.name}:
          </span>
          {otherLinks.map((lnk) => (
            <Link
              key={lnk.href}
              href={lnk.href}
              className="px-4 py-2 rounded-full border border-border bg-card hover:border-primary text-xs font-semibold text-foreground hover:text-primary transition-colors"
            >
              {lnk.label}
            </Link>
          ))}
        </section>
      </div>
    </SiteShell>
  )
}
