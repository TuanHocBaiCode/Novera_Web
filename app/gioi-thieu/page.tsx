'use client'

import Link from 'next/link'
import { Clock, MapPin, Phone, Scissors, Sparkles } from 'lucide-react'
import SiteShell from '@/components/site-shell'
import ShowroomMap from '@/components/showroom-map'
import { useStore } from '@/lib/store'

const PROCESS = [
  {
    step: '01',
    title: 'Tư vấn phong cách & chất liệu',
    desc: 'Lắng nghe câu chuyện, vóc dáng và bối cảnh sự kiện để chọn phom dáng, sắc độ vải phù hợp nhất.',
  },
  {
    step: '02',
    title: 'Lấy số đo chuẩn xác',
    desc: 'Đo hơn 20 chỉ số cơ thể trực tiếp tại showroom hoặc hỗ trợ đo từ xa kèm bản vẽ CAD.',
  },
  {
    step: '03',
    title: 'Dựng rập & đính kết thủ công',
    desc: 'Nghệ nhân cắt rập riêng, thêu tay hoa văn và hoàn thiện từng chi tiết ren, ngọc trai, thổ cẩm.',
  },
  {
    step: '04',
    title: 'Thử phom & bàn giao trọn vẹn',
    desc: 'Chỉnh sửa tinh tế đến khi vừa vặn hoàn hảo, sẵn sàng tỏa sáng cùng dịch vụ Makeup & Studio.',
  },
]

export default function AboutPage() {
  const { siteContent } = useStore()
  const { brand } = siteContent
  const hotlineHref = `tel:${brand.hotline.replace(/[^0-9+]/g, '')}`

  return (
    <SiteShell>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-primary font-semibold">
              <Sparkles className="h-4 w-4" />
              <span>Câu chuyện thương hiệu</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-foreground leading-tight">
              {brand.name} — Nơi Thanh Lịch Gặp Gỡ Bản Sắc
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Tọa lạc tại <strong>{brand.address}</strong>,{' '}
              <strong>
                {brand.name} {brand.tagline}
              </strong>{' '}
              ra đời với mong muốn mang trải nghiệm thời trang thiết kế cao cấp,
              tinh tế và gần gũi đến khách hàng.
            </p>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {brand.manifestoDescription}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/atelier"
                className="px-7 py-3 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold"
              >
                Đặt lịch ghé showroom
              </Link>
              <a
                href={hotlineHref}
                className="px-7 py-3 rounded-full border border-primary/40 text-xs uppercase tracking-widest font-semibold text-foreground hover:bg-secondary"
              >
                Hotline {brand.hotline}
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-primary/30 shadow-xl bg-card">
              <img
                src={brand.posterImage}
                alt={`${brand.name} ${brand.tagline}`}
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-primary font-semibold">
              <Scissors className="h-4 w-4" />
              <span>Quy trình chế tác tại Atelier</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
              4 Bước Tạo Nên Phom Dáng Hoàn Hảo
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PROCESS.map((p) => (
              <div
                key={p.step}
                className="p-6 rounded-3xl bg-card border border-border space-y-2.5"
              >
                <div className="font-serif text-3xl font-bold text-primary">
                  {p.step}
                </div>
                <h3 className="font-semibold text-foreground">{p.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-card border border-border p-8 grid md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-xs uppercase tracking-wider font-bold text-foreground">
                Địa chỉ Showroom
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {brand.address}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-xs uppercase tracking-wider font-bold text-foreground">
                Hotline & Zalo
              </div>
              <a
                href={hotlineHref}
                className="text-sm font-semibold text-burgundy mt-1 block"
              >
                {brand.hotline}
              </a>
            </div>
          </div>
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="text-xs uppercase tracking-wider font-bold text-foreground">
                  Giờ mở cửa
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {brand.hours}
                </p>
              </div>
            </div>
          </div>

          <ShowroomMap />
        </div>
      </SiteShell>
  )
}
