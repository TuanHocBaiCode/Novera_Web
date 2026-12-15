'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import SiteShell from '@/components/site-shell'
import { useStore } from '@/lib/store'

export default function LookbookPage() {
  const { siteContent } = useStore()
  const { brand, categories } = siteContent

  return (
    <SiteShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="text-xs uppercase tracking-[0.25em] text-primary font-semibold">
            Editorial Lookbook 2026
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-foreground">
            Ánh Sáng & Phom Dáng {brand.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Hành trình thị giác qua các dòng thiết kế biểu tượng: Áo cưới, Áo
            dài, Vest, Đồ thiết kế và Đồ thổ cẩm cao nguyên.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((c, i) => (
            <Link
              key={c.id}
              href={`/san-pham?danh-muc=${c.id}`}
              className="group rounded-3xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-xl transition-all"
            >
              <div className="aspect-[3/4] overflow-hidden relative">
                <img
                  src={c.image}
                  alt={c.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-card/90 text-[10px] font-bold uppercase tracking-widest text-primary">
                  0{i + 1} • {c.subtitle}
                </div>
              </div>
              <div className="p-5 flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-foreground">
                    {c.name}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {c.countLabel}
                  </p>
                </div>
                <span className="h-10 w-10 rounded-full border border-border group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center transition-colors">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}

          <div className="rounded-3xl overflow-hidden border border-primary/40 bg-card shadow-sm flex flex-col">
            <div className="aspect-[3/4] overflow-hidden">
              <img
                src={brand.posterImage}
                alt={`${brand.name} Poster`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5">
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Ấn Phẩm {brand.name}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {brand.servicesText} • {brand.promoText}
              </p>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  )
}
