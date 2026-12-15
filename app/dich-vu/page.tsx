'use client'

import Link from 'next/link'
import { ArrowRight, Check, Phone, Sparkles } from 'lucide-react'
import SiteShell from '@/components/site-shell'
import { useStore } from '@/lib/store'

const COMBOS = [
  {
    name: 'Combo Thanh Xuân Concept',
    discount: 'Giảm 15%',
    price: '3.900.000đ',
    items: [
      '01 trang phục tự chọn (Áo dài / Đầm thiết kế / Thổ cẩm)',
      '01 layout Makeup & làm tóc nghệ thuật',
      'Chụp 01 concept Studio ánh sáng tự nhiên',
      'Bàn giao 15 ảnh chỉnh màu cao cấp + toàn bộ file gốc',
    ],
  },
  {
    name: 'Combo Ngày Cưới Hoàn Hảo',
    discount: 'Giảm 25%',
    featured: true,
    price: '11.500.000đ',
    items: [
      '01 Áo cưới thiết kế + 01 Áo dài cưới + 01 Vest chú rể',
      'Makeup cô dâu ngày cưới + dặm lại tiệc tối',
      'Chụp phóng sự / concept studio trước ngày cưới',
      'Tặng phụ kiện cài tóc, voan cài & hoa cầm tay',
    ],
  },
  {
    name: 'Combo Ngoại Cảnh Cao Nguyên',
    discount: 'Giảm 30%',
    price: '14.900.000đ',
    items: [
      '03 bộ trang phục tự chọn (Áo cưới, Vest, Đồ thổ cẩm)',
      'Makeup & đổi 3 kiểu tóc theo từng bối cảnh',
      'Ekip chụp 1 ngày tại Lâm Đồng / Đà Lạt',
      'Tặng Album Photobook 30x30 + 02 ảnh cổng ép gỗ',
    ],
  },
]

export default function StudioServicesPage() {
  const { siteContent } = useStore()
  const { brand, studioServices } = siteContent
  const hotlineHref = `tel:${brand.hotline.replace(/[^0-9+]/g, '')}`

  return (
    <SiteShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-primary font-semibold">
            <Sparkles className="h-4 w-4" />
            <span>{brand.name} Studio & Beauty</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-foreground">
            Makeup • Concept • Ngoại Cảnh
          </h1>
          <p className="text-sm text-muted-foreground">
            Trải nghiệm dịch vụ hình ảnh trọn gói ngay tại {brand.name} — đồng
            bộ từ trang phục cao cấp, phong cách trang điểm đến từng khung hình
            giàu cảm xúc.
          </p>
        </div>

        <div className="space-y-8">
          {studioServices.map((srv, idx) => (
            <div
              key={srv.id}
              className="grid lg:grid-cols-12 gap-8 items-center rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs"
            >
              <div
                className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}
              >
                <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-secondary">
                  <img
                    src={srv.image}
                    alt={srv.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-primary/12 text-primary text-xs font-semibold">
                  {srv.tag} • {srv.duration}
                </span>
                <h2 className="font-serif text-3xl font-semibold text-foreground">
                  {srv.name}
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {srv.summary}
                </p>
                <ul className="space-y-2 text-sm text-foreground/85">
                  {srv.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-primary shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-3 flex flex-wrap items-center gap-4">
                  <span className="font-serif text-2xl font-bold text-primary">
                    {srv.priceFrom}
                  </span>
                  <Link
                    href="/atelier"
                    className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold inline-flex items-center gap-2"
                  >
                    <span>Đặt lịch tư vấn</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-8">
          <div className="text-center space-y-2">
            <div className="text-xs uppercase tracking-[0.25em] text-burgundy font-bold">
              Ưu Đãi {brand.promoText}
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
              Gói Combo Trọn Gói Tiết Kiệm
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {COMBOS.map((combo) => (
              <div
                key={combo.name}
                className={`rounded-3xl p-6 sm:p-7 border flex flex-col justify-between gap-6 ${
                  combo.featured
                    ? 'bg-gradient-to-b from-card to-secondary/70 border-primary shadow-xl'
                    : 'bg-card border-border shadow-xs'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-burgundy text-burgundy-foreground text-[11px] font-bold">
                      {combo.discount}
                    </span>
                    {combo.featured && (
                      <span className="text-[11px] font-semibold text-primary">
                        Được chọn nhiều nhất
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-foreground">
                    {combo.name}
                  </h3>
                  <div className="font-serif text-3xl font-bold text-primary">
                    {combo.price}
                  </div>
                  <ul className="space-y-2.5 text-sm text-muted-foreground pt-2 border-t border-border">
                    {combo.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <Link
                    href="/atelier"
                    className="w-full py-3 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Giữ suất ưu đãi</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={hotlineHref}
                    className="w-full py-2.5 rounded-full border border-border text-xs font-semibold text-foreground/80 hover:text-primary flex items-center justify-center gap-1.5"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Gọi {brand.hotline}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SiteShell>
  )
}
