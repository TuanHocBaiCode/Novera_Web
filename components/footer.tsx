'use client'

import Link from 'next/link'
import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useStore } from '@/lib/store'

export default function Footer() {
  const { siteContent } = useStore()
  const { brand, categories } = siteContent
  const hotlineHref = `tel:${brand.hotline.replace(/[^0-9+]/g, '')}`

  return (
    <>
      <footer className="border-t border-border bg-card text-foreground mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div>
              <div className="font-serif text-3xl font-semibold tracking-[0.22em] text-foreground">
                {brand.name}
              </div>
              <div className="text-[10px] tracking-[0.3em] uppercase text-primary font-semibold">
                {brand.tagline}
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Chuyên nhận <strong>{brand.servicesText}</strong> Vest, Áo cưới,
              Áo dài, Đồ thiết kế, Đồ thổ cẩm cùng dịch vụ Makeup, Concept và
              Chụp ảnh Ngoại cảnh trọn gói.
            </p>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-burgundy/10 text-burgundy text-xs font-semibold">
              <span>Ưu đãi đặc biệt: {brand.promoText}</span>
            </div>
          </div>

          {/* 5 Product Lines */}
          <div className="space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-primary">
              Dòng Sản Phẩm
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/san-pham?danh-muc=${c.id}`}
                    className="hover:text-primary transition-colors"
                  >
                    {c.name} — {c.subtitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services & Links */}
          <div className="space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-primary">
              Dịch Vụ & Khám Phá
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/atelier" className="hover:text-primary">
                  Atelier May đo & Đặt lịch thử đồ
                </Link>
              </li>
              <li>
                <Link href="/dich-vu" className="hover:text-primary">
                  Makeup • Concept • Chụp Ngoại cảnh
                </Link>
              </li>
              <li>
                <Link href="/trang-tri-gia-tien" className="hover:text-primary">
                  Dịch vụ Trang trí Gia Tiên
                </Link>
              </li>
              <li>
                <Link href="/trang-tri-su-kien" className="hover:text-primary">
                  Dịch vụ Trang trí Sự Kiện
                </Link>
              </li>
              <li>
                <Link href="/bo-suu-tap" className="hover:text-primary">
                  Lookbook & Bộ sưu tập 2026
                </Link>
              </li>
              <li>
                <Link href="/gioi-thieu" className="hover:text-primary">
                  Câu chuyện thương hiệu {brand.name}
                </Link>
              </li>
              <li>
                <Link href="/thanh-toan" className="hover:text-primary">
                  Đặt hàng & Áp mã giảm giá
                </Link>
              </li>
              <li>
                <Link href="/tra-cuu" className="hover:text-primary">
                  Tra cứu đơn hàng & lịch hẹn
                </Link>
              </li>
            </ul>
          </div>

          {/* Showroom Info */}
          <div className="space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-primary">
              Showroom & Liên Hệ
            </h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>{brand.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-primary shrink-0" />
                <a
                  href={hotlineHref}
                  className="font-semibold text-foreground hover:text-primary"
                >
                  {brand.hotline}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>{brand.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border/70 py-5 px-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {brand.name} {brand.tagline}. Bảo lưu mọi
          quyền • {brand.address}.
        </div>
      </footer>

      {/* Floating Quick Contact Buttons */}
      <div className="fixed bottom-5 right-5 z-30 flex flex-col gap-2.5">
        <a
          href={brand.zaloUrl}
          target="_blank"
          rel="noreferrer"
          className="h-12 px-4 rounded-full bg-card border border-primary/50 shadow-lg hover:bg-primary hover:text-primary-foreground text-foreground flex items-center gap-2 text-xs font-semibold transition-all"
          title="Nhắn Zalo"
        >
          <MessageCircle className="h-4 w-4 text-primary" />
          <span className="hidden sm:inline">Zalo tư vấn</span>
        </a>
        <a
          href={hotlineHref}
          className="h-12 px-4 rounded-full bg-burgundy text-burgundy-foreground shadow-lg hover:opacity-95 flex items-center gap-2 text-xs font-semibold transition-all"
          title={`Gọi ngay ${brand.hotline}`}
        >
          <Phone className="h-4 w-4" />
          <span className="hidden sm:inline">{brand.hotline}</span>
        </a>
      </div>
    </>
  )
}
