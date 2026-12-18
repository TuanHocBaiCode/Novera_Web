'use client'

import { ExternalLink, MapPin, Navigation, Phone } from 'lucide-react'
import { useStore } from '@/lib/store'

export default function ShowroomMap() {
  const { siteContent } = useStore()
  const { brand } = siteContent
  const encodedAddress = encodeURIComponent(brand.address)
  const embedUrl = `https://www.google.com/maps?q=${encodedAddress}&hl=vi&z=16&output=embed`
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`
  const hotlineHref = `tel:${brand.hotline.replace(/[^0-9+]/g, '')}`

  return (
    <div className="rounded-3xl bg-card border border-border overflow-hidden shadow-xs grid lg:grid-cols-12">
      <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-3">
          <div className="text-xs uppercase tracking-[0.24em] text-primary font-semibold">
            Bản Đồ Chỉ Đường Showroom
          </div>
          <h3 className="font-serif text-3xl font-semibold text-foreground leading-tight">
            Ghé Thăm {brand.name} Tại Lâm Đồng
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Không gian thử đồ riêng tư, ánh sáng tự nhiên cùng đội ngũ stylist
            hỗ trợ trực tiếp mỗi ngày.
          </p>

          <div className="space-y-2.5 pt-2 text-sm">
            <div className="flex items-start gap-2.5 text-foreground/90">
              <MapPin className="h-4 w-4 text-primary shrink-0 mt-1" />
              <span>{brand.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-primary shrink-0" />
              <a
                href={hotlineHref}
                className="font-semibold text-burgundy hover:underline"
              >
                Hotline: {brand.hotline}
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
            className="px-6 py-3 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-widest font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>Chỉ đường Google Maps</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      <div className="lg:col-span-7 min-h-[300px] lg:min-h-[360px] bg-secondary relative">
        <iframe
          title={`Bản đồ Showroom ${brand.name}`}
          src={embedUrl}
          className="w-full h-full min-h-[300px] lg:min-h-[360px] border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        {/* Clean direct link overlay covering Google's broken in-iframe "Mở trong Maps" button */}
        <a
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
          className="absolute top-2.5 left-2.5 z-10 px-3.5 py-2 rounded-lg bg-white hover:bg-secondary text-[#1a73e8] text-xs font-semibold shadow-md border border-border/60 inline-flex items-center gap-1.5 transition-colors"
        >
          <span>Mở trong Maps</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  )
}
