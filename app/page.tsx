'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Mountain,
  Ruler,
  Sparkles,
  Star,
} from 'lucide-react'
import SiteShell from '@/components/site-shell'
import ProductCard from '@/components/product-card'
import AtelierMannequin, { BodyMetrics } from '@/components/atelier-mannequin'
import ShowroomMap from '@/components/showroom-map'
import { formatVND } from '@/lib/data'
import { useStore } from '@/lib/store'
import { sounds } from '@/lib/sound'

export default function HomePage() {
  const { siteContent, setOracleOpen, soundEnabled } = useStore()
  const {
    brand,
    heroSlides,
    categories,
    products,
    promoCodes,
    studioServices,
    testimonials,
  } = siteContent

  const [slide, setSlide] = useState(0)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [previewMetrics, setPreviewMetrics] = useState<BodyMetrics>({
    height: 165,
    bust: 86,
    waist: 66,
    hip: 92,
  })

  useEffect(() => {
    if (heroSlides.length <= 1) return
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % heroSlides.length)
    }, 6500)
    return () => clearInterval(timer)
  }, [heroSlides.length])

  const safeIdx = slide % Math.max(1, heroSlides.length)
  const current = heroSlides[safeIdx] || heroSlides[0]
  const featuredProducts = products.filter((p) => p.featured)
  const displayFeatured =
    featuredProducts.length > 0 ? featuredProducts : products.slice(0, 6)
  const activePromos = promoCodes.filter((p) => p.active)

  const handleCopyCode = (code: string) => {
    if (soundEnabled) sounds.playSuccess()
    navigator.clipboard?.writeText(code).catch(() => {})
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2200)
  }

  return (
    <SiteShell>
      {/* 01. BRIGHT LUXURY EDITORIAL HERO */}
      {current && (
        <section className="relative overflow-hidden bg-gradient-to-br from-background via-card to-secondary/70 border-b border-border">
          <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-burgundy/6 blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20 grid lg:grid-cols-12 gap-10 items-center relative">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-card border border-primary/35 shadow-xs text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-primary font-semibold max-w-full">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span className="leading-snug">{current.eyebrow}</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-foreground leading-[1.12] tracking-tight">
                {current.title}
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
                {current.subtitle}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/san-pham?danh-muc=${c.id}`}
                    className="px-3.5 py-1.5 rounded-full bg-card/90 border border-border hover:border-primary text-xs font-medium text-foreground/85 hover:text-primary transition-colors"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={current.ctaPrimaryHref}
                  className="px-7 py-3.5 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-2 shadow-md shadow-primary/20 transition-all"
                >
                  <span>{current.ctaPrimaryLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={current.ctaSecondaryHref}
                  className="px-7 py-3.5 rounded-full bg-card hover:bg-secondary border border-primary/40 text-foreground text-xs uppercase tracking-[0.18em] font-semibold transition-all"
                >
                  {current.ctaSecondaryLabel}
                </Link>
              </div>

              {heroSlides.length > 1 && (
                <div className="flex items-center gap-4 pt-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSlide(
                          (prev) =>
                            (prev - 1 + heroSlides.length) % heroSlides.length
                        )
                      }
                      className="h-9 w-9 rounded-full border border-border bg-card hover:border-primary flex items-center justify-center cursor-pointer"
                      aria-label="Slide trước"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSlide((prev) => (prev + 1) % heroSlides.length)
                      }
                      className="h-9 w-9 rounded-full border border-border bg-card hover:border-primary flex items-center justify-center cursor-pointer"
                      aria-label="Slide tiếp theo"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    {heroSlides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlide(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === safeIdx ? 'w-10 bg-primary' : 'w-3 bg-border'
                        }`}
                        aria-label={`Chuyển slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Sunlit Arch Editorial Visual */}
            <div className="lg:col-span-6 relative flex justify-center">
              <div className="relative w-full max-w-md lg:max-w-lg">
                <div className="aspect-[3/4] rounded-t-[180px] rounded-b-3xl overflow-hidden border-2 border-primary/30 bg-card shadow-[0_24px_70px_rgba(182,137,66,0.18)]">
                  <img
                    src={current.image}
                    alt={current.title}
                    className="w-full h-full object-cover transition-all duration-700"
                  />
                </div>

                <div className="absolute -bottom-5 left-3 sm:-left-6 rounded-2xl bg-card/95 backdrop-blur-md border border-primary/35 p-3.5 sm:p-4 shadow-xl max-w-[220px] sm:max-w-[230px]">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-burgundy font-bold">
                    Ưu đãi đặc quyền
                  </div>
                  <div className="font-serif text-2xl font-bold text-primary mt-0.5">
                    {brand.promoText}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Áp dụng {brand.servicesText} & Studio
                  </div>
                </div>

                <div className="hidden sm:flex absolute top-8 -right-6 rounded-2xl bg-card/95 backdrop-blur-md border border-border px-4 py-3 shadow-lg items-center gap-2.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <div className="text-xs">
                    <div className="font-semibold text-foreground">
                      Showroom {brand.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {brand.hours.split('(')[0]}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 02. BRIGHT LUXURY MARQUEE TICKER */}
      <div className="w-full bg-card border-b border-border py-4 overflow-hidden select-none">
        <div className="animate-marquee flex gap-12 text-xs uppercase tracking-[0.24em] text-foreground/80 font-medium">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-12 shrink-0">
              <span className="font-serif italic text-base tracking-normal text-primary font-semibold">
                {brand.name} {brand.tagline}
              </span>
              <span className="text-primary/40">✦</span>
              <span>{brand.servicesText}</span>
              <span className="text-primary/40">✦</span>
              <span>{categories.map((c) => c.name.toUpperCase()).join(' • ')}</span>
              <span className="text-primary/40">✦</span>
              <span className="text-burgundy font-semibold">
                {brand.promoText}
              </span>
              <span className="text-primary/40">✦</span>
              <span>MAKEUP • CONCEPT • NGOẠI CẢNH</span>
              <span className="text-primary/40">✦</span>
              <span>HOTLINE {brand.hotline}</span>
              <span className="text-primary/40">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* 03. BRAND MANIFESTO */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <div className="text-xs uppercase tracking-[0.28em] text-primary font-semibold">
          {brand.manifestoEyebrow}
        </div>
        <h2 className="font-serif text-3xl sm:text-5xl font-medium text-foreground leading-tight">
          {brand.manifestoTitle}
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          {brand.manifestoDescription}
        </p>
      </section>

      {/* 04. 5 PRODUCT LINES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-primary font-semibold">
              Dòng Sản Phẩm Chủ Lực
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground mt-1">
              Tinh Hoa Thiết Kế Tại {brand.name}
            </h2>
          </div>
          <Link
            href="/san-pham"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-primary hover:text-accent"
          >
            <span>Xem tất cả sản phẩm</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/san-pham?danh-muc=${cat.id}`}
              className="group relative rounded-3xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-xl hover:border-primary/60 transition-all duration-300 flex flex-col"
            >
              <div className="aspect-[3/4] overflow-hidden bg-secondary relative">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-foreground/65 via-foreground/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#F5DC9F]">
                    {cat.subtitle}
                  </div>
                  <h3 className="font-serif text-2xl font-semibold">
                    {cat.name}
                  </h3>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                  {cat.description}
                </p>
                <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px]">
                  <span className="text-primary font-semibold">
                    Thuê từ {formatVND(cat.startingRent)}
                  </span>
                  <span className="text-muted-foreground">{cat.countLabel}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 05. SIGNATURE PIECES */}
      <section className="bg-secondary/45 border-y border-border py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-primary font-semibold">
                Tuyệt Tác Nổi Bật
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground mt-1">
                Linh Hoạt Chọn Thuê Hoặc Mua / May Đo
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setOracleOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-card border border-primary/40 text-xs uppercase tracking-wider font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Chưa biết chọn mẫu nào? Thử Tư vấn AI</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayFeatured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 06. STUDIO SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <div className="text-xs uppercase tracking-[0.25em] text-primary font-semibold">
            Dịch Vụ Trọn Gói Tại {brand.name} Studio
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-foreground">
            Makeup • Concept • Ngoại Cảnh
          </h2>
          <p className="text-sm text-muted-foreground">
            Đồng hành từ khâu chọn trang phục, trang điểm chuyên nghiệp đến xây
            dựng concept studio và chụp ảnh ngoại cảnh.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {studioServices.map((srv, i) => {
            const Icon = i === 0 ? Sparkles : i === 1 ? Camera : Mountain
            return (
              <div
                key={srv.id}
                className="rounded-3xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/50 transition-all flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-secondary relative">
                  <img
                    src={srv.image}
                    alt={srv.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-card/90 backdrop-blur-xs text-[11px] font-semibold text-primary border border-border">
                    {srv.tag}
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-primary" />
                      <h3 className="font-serif text-2xl font-semibold text-foreground">
                        {srv.name}
                      </h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {srv.summary}
                    </p>
                    <ul className="space-y-1.5 pt-1 text-xs text-foreground/85">
                      {srv.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-4 border-t border-border flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Trọn gói
                      </div>
                      <div className="text-sm font-bold text-primary">
                        {srv.priceFrom}
                      </div>
                    </div>
                    <Link
                      href="/dich-vu"
                      className="text-xs font-semibold uppercase tracking-wider text-burgundy hover:underline inline-flex items-center gap-1"
                    >
                      <span>Chi tiết</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 07. ATELIER CAD MANNEQUIN SHOWCASE */}
      <section className="bg-secondary/40 border-y border-border py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-primary font-semibold">
              <Ruler className="h-4 w-4" />
              <span>{brand.name} Bespoke Atelier</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-foreground leading-tight">
              May Đo Chuẩn Phom Với Bản Vẽ Số Đo Tương Tác
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Dù bạn đặt may Áo cưới, Áo dài, Vest chú rể hay Đồ thổ cẩm riêng,
              công cụ mô phỏng số đo trực quan giúp bạn ước lượng dáng chuẩn và
              đặt lịch thử đồ nhanh chóng ngay tại showroom hoặc may đo từ xa.
            </p>
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { num: '100%', label: 'May đo theo dáng' },
                { num: `${categories.length} dòng`, label: 'Sản phẩm chủ lực' },
                { num: '10-30%', label: 'Ưu đãi đặt sớm' },
              ].map((s) => (
                <div
                  key={s.label}
                  className="p-4 rounded-2xl bg-card border border-border text-center"
                >
                  <div className="font-serif text-2xl font-bold text-primary">
                    {s.num}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Link
                href="/atelier"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-[0.18em] font-semibold transition-all"
              >
                <span>Mở xưởng may đo & Đặt lịch</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <AtelierMannequin
              metrics={previewMetrics}
              onChange={setPreviewMetrics}
            />
          </div>
        </div>
      </section>

      {/* 08. PROMO VOUCHER BANNER */}
      {activePromos.length > 0 && (
        <section id="uu-dai" className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <div className="rounded-[32px] bg-gradient-to-br from-burgundy via-[#8A1E2C] to-[#63121C] text-burgundy-foreground p-8 sm:p-12 shadow-2xl relative overflow-hidden">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#E8C98A]/15 blur-3xl pointer-events-none" />
            <div className="relative grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-3">
                <div className="text-xs uppercase tracking-[0.26em] text-[#F5DC9F] font-semibold">
                  Ưu đãi độc quyền {brand.name}
                </div>
                <h2 className="font-serif text-4xl sm:text-5xl font-bold">
                  {brand.promoText}
                </h2>
                <p className="text-sm text-white/85 leading-relaxed">
                  Nhấn để sao chép mã ưu đãi và áp dụng trực tiếp khi đặt May,
                  Mua, Cho thuê hoặc Combo Makeup – Concept – Ngoại cảnh.
                </p>
              </div>

              <div className="lg:col-span-7 grid sm:grid-cols-3 gap-4">
                {activePromos.map((info) => (
                  <button
                    key={info.code}
                    type="button"
                    onClick={() => handleCopyCode(info.code)}
                    className="p-4 rounded-2xl bg-white/10 hover:bg-white/18 border border-[#F5DC9F]/35 text-left transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-2xl font-bold text-[#F5DC9F]">
                        -{info.percent}%
                      </span>
                      {copiedCode === info.code ? (
                        <Check className="h-4 w-4 text-emerald-300" />
                      ) : (
                        <Copy className="h-4 w-4 text-white/70" />
                      )}
                    </div>
                    <div className="mt-2 font-mono text-xs tracking-widest font-bold text-white">
                      {info.code}
                    </div>
                    <div className="mt-1 text-[11px] text-white/80">
                      {copiedCode === info.code
                        ? 'Đã sao chép mã!'
                        : info.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 09. TESTIMONIALS & SHOWROOM LOCATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8 space-y-14">
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="p-6 rounded-3xl bg-card border border-border shadow-xs space-y-3"
            >
              <div className="flex gap-1 text-primary">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <p className="text-sm text-foreground/85 leading-relaxed italic">
                “{t.quote}”
              </p>
              <div className="pt-2 border-t border-border/60">
                <div className="text-sm font-semibold text-foreground">
                  {t.name}
                </div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </div>
          ))}
        </div>

        <ShowroomMap />
      </section>
    </SiteShell>
  )
}
