'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  Check,
  Heart,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react'
import SiteShell from '@/components/site-shell'
import ProductCard from '@/components/product-card'
import { formatVND, OrderMode } from '@/lib/data'
import { useStore } from '@/lib/store'

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>()
  const { siteContent, addToCart, setCartOpen, wishlist, toggleWishlist } =
    useStore()
  const { products, brand } = siteContent
  const product = products.find((p) => p.id === params.id) || products[0]

  const [mode, setMode] = useState<OrderMode>('rent')
  const [selectedSize, setSelectedSize] = useState(product?.sizes[0] || 'M')
  const [selectedColor, setSelectedColor] = useState(
    product?.colors[0] || 'Tiêu chuẩn'
  )
  const [activeImage, setActiveImage] = useState(product?.image || '')

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'M')
      setSelectedColor(product.colors[0] || 'Tiêu chuẩn')
      setActiveImage(product.image)
    }
  }, [product])

  if (!product) return null

  const isLiked = wishlist.includes(product.id)
  const price = mode === 'rent' ? product.rentPrice : product.buyPrice
  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 3)

  return (
    <SiteShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-16">
        <Link
          href="/san-pham"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại bộ sưu tập</span>
        </Link>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[3/4] rounded-3xl overflow-hidden border border-border bg-card shadow-lg">
              <img
                src={activeImage || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.gallery.length > 1 && (
              <div className="flex gap-3">
                {product.gallery.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`h-24 w-20 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImage === img
                        ? 'border-primary shadow'
                        : 'border-border opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-primary font-semibold">
                <span>{product.categoryName}</span>
                <span>•</span>
                <span>{product.code}</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground mt-2">
                {product.name}
              </h1>
              <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
              <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Chọn hình thức dịch vụ
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMode('rent')}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    mode === 'rent'
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="text-xs font-semibold text-foreground">
                    Cho thuê trọn gói
                  </div>
                  <div className="text-lg font-bold text-primary mt-0.5">
                    {formatVND(product.rentPrice)}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('buy')}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    mode === 'buy'
                      ? 'border-burgundy bg-burgundy/8'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="text-xs font-semibold text-foreground">
                    Mua / May đo mới
                  </div>
                  <div className="text-lg font-bold text-burgundy mt-0.5">
                    {formatVND(product.buyPrice)}
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Tông màu: <strong className="text-foreground">{selectedColor}</strong>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      selectedColor === c
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card border-border text-foreground/80'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                  Kích thước
                </span>
                <Link
                  href="/atelier"
                  className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Đo số đo chuẩn bằng CAD</span>
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`min-w-12 px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedSize === s
                        ? 'bg-foreground text-background border-foreground'
                        : 'bg-card border-border text-foreground/80 hover:border-primary'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  addToCart({
                    id: product.id,
                    name: product.name,
                    image: product.image,
                    price,
                    mode,
                    size: selectedSize,
                    color: selectedColor,
                  })
                  setCartOpen(true)
                }}
                className="flex-1 min-w-[200px] py-4 px-6 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {mode === 'rent' ? 'Thêm thuê vào giỏ' : 'Thêm mua vào giỏ'} •{' '}
                  {formatVND(price)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`h-13 w-13 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isLiked
                    ? 'bg-burgundy text-burgundy-foreground border-burgundy'
                    : 'bg-card border-border hover:border-burgundy'
                }`}
                aria-label="Lưu yêu thích"
              >
                <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-secondary/50 border border-border space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Chất liệu:</strong> {product.material}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Chế tác:</strong> {product.craftsmanship}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  Chỉnh sửa phom dáng miễn phí theo số đo khi đến thử tại
                  Showroom {brand.name}.
                </span>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="space-y-6 pt-6 border-t border-border">
            <h2 className="font-serif text-3xl font-semibold text-foreground">
              Thiết Kế Cùng Dòng
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </SiteShell>
  )
}
