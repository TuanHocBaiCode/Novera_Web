'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Heart, ShoppingBag } from 'lucide-react'
import { formatVND, OrderMode, Product } from '@/lib/data'
import { useStore } from '@/lib/store'

interface ProductCardProps {
  product: Product
  defaultMode?: OrderMode
}

export default function ProductCard({
  product,
  defaultMode = 'rent',
}: ProductCardProps) {
  const { addToCart, setCartOpen, wishlist, toggleWishlist } = useStore()
  const [mode, setMode] = useState<OrderMode>(defaultMode)
  const isLiked = wishlist.includes(product.id)

  const displayPrice = mode === 'rent' ? product.rentPrice : product.buyPrice

  return (
    <div className="group rounded-3xl border border-border bg-card overflow-hidden shadow-[0_8px_30px_rgba(35,27,22,0.04)] hover:shadow-[0_18px_45px_rgba(182,137,66,0.12)] hover:border-primary/50 transition-all duration-300 flex flex-col">
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
        <Link href={`/san-pham/${product.id}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge && (
            <span className="px-2.5 py-1 rounded-full bg-burgundy text-burgundy-foreground text-[10px] uppercase tracking-wider font-semibold shadow-sm">
              {product.badge}
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full bg-card/90 backdrop-blur-xs text-foreground text-[10px] uppercase tracking-wider font-medium border border-border/60">
            {product.categoryName}
          </span>
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Yêu thích"
          className={`absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
            isLiked
              ? 'bg-burgundy text-burgundy-foreground border-burgundy'
              : 'bg-card/90 text-foreground/80 border-border/60 hover:text-burgundy'
          }`}
        >
          <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Rent/Buy toggle overlay */}
        <div className="absolute bottom-3 inset-x-3 flex justify-center">
          <div className="inline-flex rounded-full bg-card/92 backdrop-blur-md p-1 border border-border/70 shadow-sm">
            <button
              type="button"
              onClick={() => setMode('rent')}
              className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                mode === 'rent'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground/70 hover:text-foreground'
              }`}
            >
              Thuê
            </button>
            <button
              type="button"
              onClick={() => setMode('buy')}
              className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                mode === 'buy'
                  ? 'bg-burgundy text-burgundy-foreground'
                  : 'text-foreground/70 hover:text-foreground'
              }`}
            >
              Mua / May
            </button>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {product.code}
          </div>
          <Link
            href={`/san-pham/${product.id}`}
            className="mt-1 block font-serif text-lg font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 leading-snug"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-end justify-between gap-2 pt-2 border-t border-border/60">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {mode === 'rent' ? 'Giá cho thuê' : 'Giá mua / may đo'}
            </div>
            <div className="text-base font-bold text-primary">
              {formatVND(displayPrice)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              addToCart({
                id: product.id,
                name: product.name,
                image: product.image,
                price: displayPrice,
                mode,
                size: product.sizes[0],
                color: product.colors[0],
              })
              setCartOpen(true)
            }}
            className="h-9 px-3.5 rounded-full bg-secondary hover:bg-primary hover:text-primary-foreground text-foreground text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Chọn</span>
          </button>
        </div>
      </div>
    </div>
  )
}
