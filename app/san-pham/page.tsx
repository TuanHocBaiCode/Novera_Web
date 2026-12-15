'use client'

import { Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Grid2X2, Grid3X3, LayoutGrid, Search } from 'lucide-react'
import SiteShell from '@/components/site-shell'
import ProductCard from '@/components/product-card'
import { CategoryId, OrderMode } from '@/lib/data'
import { useStore } from '@/lib/store'

function ShopContent() {
  const { siteContent } = useStore()
  const { brand, categories, products } = siteContent

  const searchParams = useSearchParams()
  const initialCat =
    (searchParams.get('danh-muc') as CategoryId | null) || 'all'

  const [selectedCat, setSelectedCat] = useState<CategoryId | 'all'>(initialCat)
  const [defaultMode, setDefaultMode] = useState<OrderMode>('rent')
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState<'default' | 'asc' | 'desc'>('default')
  const [cols, setCols] = useState<2 | 3 | 4>(3)

  const filtered = useMemo(() => {
    let list = [...products]
    if (selectedCat !== 'all') {
      list = list.filter((p) => p.category === selectedCat)
    }
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q)
      )
    }
    if (sortBy === 'asc') {
      list.sort((a, b) =>
        defaultMode === 'rent'
          ? a.rentPrice - b.rentPrice
          : a.buyPrice - b.buyPrice
      )
    } else if (sortBy === 'desc') {
      list.sort((a, b) =>
        defaultMode === 'rent'
          ? b.rentPrice - a.rentPrice
          : b.buyPrice - a.buyPrice
      )
    }
    return list
  }, [products, selectedCat, query, sortBy, defaultMode])

  const gridClass =
    cols === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : cols === 4
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="text-xs uppercase tracking-[0.25em] text-primary font-semibold">
          {brand.name} Showroom • {brand.servicesText}
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-foreground">
          Bộ Sưu Tập Trang Phục
        </h1>
        <p className="text-sm text-muted-foreground">
          Khám phá đầy đủ {categories.length} dòng sản phẩm thiết kế độc quyền
          tại {brand.name}. Bạn có thể linh hoạt chọn thuê hoặc đặt mua / may đo
          theo số đo riêng.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={`px-5 py-2 rounded-full text-xs uppercase tracking-wider font-semibold border transition-all cursor-pointer ${
            selectedCat === 'all'
              ? 'bg-primary text-primary-foreground border-primary shadow-sm'
              : 'bg-card border-border text-foreground/80 hover:border-primary'
          }`}
        >
          Tất cả ({products.length})
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCat(c.id)}
            className={`px-5 py-2 rounded-full text-xs uppercase tracking-wider font-semibold border transition-all cursor-pointer ${
              selectedCat === c.id
                ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                : 'bg-card border-border text-foreground/80 hover:border-primary'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-card border border-border flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm áo cưới, áo dài, vest, thổ cẩm..."
            className="w-full pl-10 pr-4 py-2 rounded-full bg-background border border-border text-sm focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-full bg-secondary p-1 border border-border text-xs">
            <button
              type="button"
              onClick={() => setDefaultMode('rent')}
              className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${
                defaultMode === 'rent'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground/75'
              }`}
            >
              Giá Thuê
            </button>
            <button
              type="button"
              onClick={() => setDefaultMode('buy')}
              className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${
                defaultMode === 'buy'
                  ? 'bg-burgundy text-burgundy-foreground'
                  : 'text-foreground/75'
              }`}
            >
              Giá Mua / May
            </button>
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'default' | 'asc' | 'desc')
            }
            className="px-3.5 py-2 rounded-full bg-background border border-border text-xs font-medium focus:outline-none focus:border-primary"
          >
            <option value="default">Mặc định</option>
            <option value="asc">Giá thấp đến cao</option>
            <option value="desc">Giá cao đến thấp</option>
          </select>

          <div className="hidden lg:inline-flex items-center gap-1 border border-border rounded-full p-1 bg-background">
            {[
              { n: 2 as const, icon: Grid2X2 },
              { n: 3 as const, icon: Grid3X3 },
              { n: 4 as const, icon: LayoutGrid },
            ].map(({ n, icon: Icon }) => (
              <button
                key={n}
                type="button"
                onClick={() => setCols(n)}
                className={`p-1.5 rounded-full cursor-pointer ${
                  cols === n
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title={`Hiển thị ${n} cột`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 rounded-3xl border border-border bg-card text-muted-foreground">
          Không tìm thấy sản phẩm phù hợp với từ khóa của bạn.
        </div>
      ) : (
        <div className={`grid ${gridClass} gap-6`}>
          {filtered.map((product) => (
            <ProductCard
              key={`${product.id}-${defaultMode}`}
              product={product}
              defaultMode={defaultMode}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function ShopPage() {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-6 py-20 text-center text-muted-foreground">
            Đang tải bộ sưu tập NOVERA...
          </div>
        }
      >
        <ShopContent />
      </Suspense>
    </SiteShell>
  )
}
