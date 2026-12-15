'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  ArrowRight,
  Check,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { formatVND } from '@/lib/data'
import { useStore } from '@/lib/store'
import { sounds } from '@/lib/sound'

export default function Drawers() {
  const {
    siteContent,
    cart,
    removeFromCart,
    updateQuantity,
    addToCart,
    wishlist,
    toggleWishlist,
    isCartOpen,
    setCartOpen,
    isWishlistOpen,
    setWishlistOpen,
    isOracleOpen,
    setOracleOpen,
    soundEnabled,
  } = useStore()

  const { products, promoCodes } = siteContent
  const activePromos = promoCodes.filter((p) => p.active)

  const [step, setStep] = useState(1)
  const [occasion, setOccasion] = useState<string>('')
  const [stylePref, setStylePref] = useState<string>('')
  const [modePref, setModePref] = useState<'rent' | 'buy'>('rent')
  const [addedAll, setAddedAll] = useState(false)

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id))

  const getRecommendedProducts = () => {
    const byCat = (cat: string) => products.find((p) => p.category === cat)
    let picked = []
    if (occasion === 'cuoi') {
      picked = [byCat('ao-cuoi'), byCat('ao-dai'), byCat('vest')]
    } else if (occasion === 'thocam') {
      picked = products.filter((p) => p.category === 'do-tho-cam').slice(0, 3)
    } else if (occasion === 'tiec') {
      picked = [byCat('do-thiet-ke'), byCat('vest'), byCat('ao-dai')]
    } else {
      picked = [byCat('ao-cuoi'), byCat('do-thiet-ke'), byCat('do-tho-cam')]
    }
    const valid = picked.filter((x): x is (typeof products)[number] => Boolean(x))
    return valid.length > 0 ? valid : products.slice(0, 3)
  }

  const resetOracle = () => {
    setStep(1)
    setOccasion('')
    setStylePref('')
    setAddedAll(false)
  }

  return (
    <>
      {/* CART DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-foreground/25 backdrop-blur-xs">
          <div className="w-full max-w-md bg-card h-full shadow-2xl border-l border-border flex flex-col">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-primary" />
                <h2 className="font-serif text-2xl font-semibold text-foreground">
                  Giỏ Trang Phục
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="h-9 w-9 rounded-full hover:bg-secondary flex items-center justify-center cursor-pointer"
                aria-label="Đóng giỏ hàng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="h-16 w-16 mx-auto rounded-full bg-secondary flex items-center justify-center text-primary">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Giỏ hàng của bạn đang trống. Hãy khám phá các thiết kế Vest,
                    Áo cưới, Áo dài, Đồ thiết kế & Thổ cẩm tại{' '}
                    {siteContent.brand.name}.
                  </p>
                  <Link
                    href="/san-pham"
                    onClick={() => setCartOpen(false)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold"
                  >
                    <span>Xem bộ sưu tập</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={`${item.id}-${item.mode}-${item.size}`}
                    className="flex gap-3.5 p-3 rounded-2xl border border-border bg-background/60"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-24 w-20 rounded-xl object-cover shrink-0 border border-border/60"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-foreground line-clamp-2">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item.id, item.mode, item.size)
                          }
                          className="text-muted-foreground hover:text-burgundy cursor-pointer"
                          aria-label="Xóa"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span
                          className={`px-2 py-0.5 rounded-full font-semibold ${
                            item.mode === 'rent'
                              ? 'bg-primary/15 text-primary'
                              : 'bg-burgundy/10 text-burgundy'
                          }`}
                        >
                          {item.mode === 'rent' ? 'Thuê' : 'Mua / May'}
                        </span>
                        <span className="text-muted-foreground">
                          Size: {item.size}
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="text-sm font-bold text-primary">
                          {formatVND(item.price)}
                        </span>
                        <div className="flex items-center gap-1.5 border border-border rounded-full px-2 py-0.5 bg-card">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.mode, item.size, -1)
                            }
                            className="p-0.5 hover:text-primary cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-semibold w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.mode, item.size, 1)
                            }
                            className="p-0.5 hover:text-primary cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-border bg-secondary/40 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Tạm tính</span>
                  <span className="font-serif text-2xl font-bold text-foreground">
                    {formatVND(cartTotal)}
                  </span>
                </div>
                {activePromos.length > 0 && (
                  <p className="text-[11px] text-burgundy">
                    * Nhập mã{' '}
                    <strong>
                      {activePromos.map((p) => p.code).join(' / ')}
                    </strong>{' '}
                    ở bước thanh toán để nhận ưu đãi.
                  </p>
                )}
                <Link
                  href="/thanh-toan"
                  onClick={() => setCartOpen(false)}
                  className="w-full py-3.5 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Tiến hành đặt hàng / đặt thuê</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* WISHLIST DRAWER */}
      {isWishlistOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-foreground/25 backdrop-blur-xs">
          <div className="w-full max-w-md bg-card h-full shadow-2xl border-l border-border flex flex-col">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Heart className="h-5 w-5 text-burgundy" />
                <h2 className="font-serif text-2xl font-semibold text-foreground">
                  Danh Sách Yêu Thích
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                className="h-9 w-9 rounded-full hover:bg-secondary flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {wishlistProducts.length === 0 ? (
                <div className="text-center py-16 text-sm text-muted-foreground">
                  Bạn chưa lưu mẫu thiết kế nào. Nhấn biểu tượng trái tim trên
                  sản phẩm để lưu lại nhé!
                </div>
              ) : (
                wishlistProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex gap-3 p-3 rounded-2xl border border-border bg-background/60 items-center"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="h-20 w-16 rounded-xl object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/san-pham/${p.id}`}
                        onClick={() => setWishlistOpen(false)}
                        className="text-sm font-semibold text-foreground hover:text-primary line-clamp-1"
                      >
                        {p.name}
                      </Link>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Thuê: {formatVND(p.rentPrice)} • Mua:{' '}
                        {formatVND(p.buyPrice)}
                      </div>
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart({
                              id: p.id,
                              name: p.name,
                              image: p.image,
                              price: p.rentPrice,
                              mode: 'rent',
                              size: p.sizes[0] || 'M',
                              color: p.colors[0] || 'Tiêu chuẩn',
                            })
                            setWishlistOpen(false)
                            setCartOpen(true)
                          }}
                          className="text-[11px] px-3 py-1 rounded-full bg-primary text-primary-foreground font-medium cursor-pointer"
                        >
                          Thêm thuê
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(p.id)}
                          className="text-[11px] px-3 py-1 rounded-full border border-border text-muted-foreground hover:text-burgundy cursor-pointer"
                        >
                          Bỏ lưu
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* STYLE ORACLE MODAL */}
      {isOracleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/30 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-3xl bg-card border border-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-border flex items-center justify-between bg-secondary/40">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-5 w-5 text-primary" />
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-foreground">
                    {siteContent.brand.name} Style Stylist
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Gợi ý set trang phục hoàn hảo trong 3 bước ngắn
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOracleOpen(false)
                  resetOracle()
                }}
                className="h-9 w-9 rounded-full hover:bg-secondary flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {step === 1 && (
                <div className="space-y-4">
                  <div className="text-xs uppercase tracking-widest text-primary font-semibold">
                    Bước 1 / 3 • Dịp quan trọng của bạn
                  </div>
                  <h3 className="font-serif text-2xl text-foreground">
                    Bạn đang chuẩn bị trang phục cho dịp nào?
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      {
                        id: 'cuoi',
                        title: 'Lễ Cưới & Ăn Hỏi',
                        desc: 'Áo cưới, Áo dài cưới, Vest chú rể đồng điệu',
                      },
                      {
                        id: 'tiec',
                        title: 'Dạ Tiệc & Sự Kiện',
                        desc: 'Đầm thiết kế sang trọng, Vest lịch lãm',
                      },
                      {
                        id: 'thocam',
                        title: 'Concept & Lễ Hội Thổ Cẩm',
                        desc: 'Trang phục thổ cẩm cao cấp Tây Nguyên',
                      },
                      {
                        id: 'ngoai-canh',
                        title: 'Chụp Ảnh Ngoại Cảnh',
                        desc: 'Combo trang phục + Makeup + Concept',
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          if (soundEnabled) sounds.playClick()
                          setOccasion(opt.id)
                        }}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          occasion === opt.id
                            ? 'border-primary bg-primary/10 shadow-sm'
                            : 'border-border hover:border-primary/50 bg-background/50'
                        }`}
                      >
                        <div className="font-semibold text-sm text-foreground">
                          {opt.title}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {opt.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="text-xs uppercase tracking-widest text-primary font-semibold">
                    Bước 2 / 3 • Cảm hứng thẩm mỹ
                  </div>
                  <h3 className="font-serif text-2xl text-foreground">
                    Bạn yêu thích phong cách & hình thức nào?
                  </h3>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {[
                      'Hoàng gia lộng lẫy',
                      'Tối giản thanh lịch',
                      'Bản sắc truyền thống',
                    ].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          if (soundEnabled) sounds.playClick()
                          setStylePref(s)
                        }}
                        className={`p-4 rounded-2xl border text-sm font-medium transition-all cursor-pointer ${
                          stylePref === s
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="pt-2">
                    <div className="text-xs text-muted-foreground mb-2">
                      Hình thức bạn ưu tiên:
                    </div>
                    <div className="flex gap-3">
                      {[
                        { id: 'rent' as const, label: 'Cho thuê trọn gói' },
                        { id: 'buy' as const, label: 'Mua / May đo riêng' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setModePref(m.id)}
                          className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            modePref === m.id
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'border-border text-foreground/80'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="text-xs uppercase tracking-widest text-primary font-semibold">
                    Kết quả gợi ý từ {siteContent.brand.name} Atelier
                  </div>
                  <h3 className="font-serif text-2xl text-foreground">
                    Bộ thiết kế dành riêng cho bạn ({stylePref || 'Tinh tế'})
                  </h3>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {getRecommendedProducts().map((p) => (
                      <Link
                        key={p.id}
                        href={`/san-pham/${p.id}`}
                        onClick={() => setOracleOpen(false)}
                        className="rounded-2xl border border-border bg-background/60 p-2.5 hover:border-primary transition-colors"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="aspect-[3/4] w-full rounded-xl object-cover mb-2"
                        />
                        <div className="text-xs font-semibold text-foreground line-clamp-2">
                          {p.name}
                        </div>
                        <div className="text-xs font-bold text-primary mt-1">
                          {formatVND(
                            modePref === 'rent' ? p.rentPrice : p.buyPrice
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-border bg-secondary/30 flex items-center justify-between">
              {step < 3 ? (
                <>
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep(step - 1)}
                      className="px-5 py-2.5 rounded-full border border-border text-xs font-semibold cursor-pointer"
                    >
                      Quay lại
                    </button>
                  ) : (
                    <div />
                  )}
                  <button
                    type="button"
                    disabled={
                      (step === 1 && !occasion) || (step === 2 && !stylePref)
                    }
                    onClick={() => {
                      if (soundEnabled) sounds.playSweep()
                      setStep(step + 1)
                    }}
                    className="px-7 py-2.5 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    {step === 2 ? 'Xem gợi ý' : 'Tiếp theo'}
                  </button>
                </>
              ) : (
                <div className="flex w-full justify-between items-center gap-3">
                  <button
                    type="button"
                    onClick={resetOracle}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-border text-xs font-semibold cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Chọn lại</span>
                  </button>
                  <button
                    type="button"
                    disabled={addedAll}
                    onClick={() => {
                      getRecommendedProducts().forEach((p) =>
                        addToCart({
                          id: p.id,
                          name: p.name,
                          image: p.image,
                          price:
                            modePref === 'rent' ? p.rentPrice : p.buyPrice,
                          mode: modePref,
                          size: p.sizes[0] || 'M',
                          color: p.colors[0] || 'Tiêu chuẩn',
                        })
                      )
                      setAddedAll(true)
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold cursor-pointer"
                  >
                    {addedAll ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Đã thêm vào giỏ</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" />
                        <span>Thêm cả bộ vào giỏ</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
