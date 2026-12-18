'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Palette,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { BrightTheme, useStore } from '@/lib/store'
import { sounds } from '@/lib/sound'

const NAV_LINKS = [
  { href: '/', label: 'Trang chủ' },
  { href: '/san-pham', label: 'Sản phẩm' },
  { href: '/atelier', label: 'Atelier May đo' },
  { href: '/bo-suu-tap', label: 'Lookbook' },
  { href: '/tra-cuu', label: 'Tra cứu đơn' },
  { href: '/gioi-thieu', label: 'Về NOVERA' },
]

const SERVICE_LINKS = [
  {
    href: '/dich-vu',
    label: 'Makeup • Concept • Ngoại cảnh',
    desc: 'Trang điểm & chụp ảnh trọn gói',
  },
  {
    href: '/trang-tri-gia-tien',
    label: 'Trang trí Gia Tiên',
    desc: 'Lễ ăn hỏi, vu quy & thành hôn tại tư gia',
  },
  {
    href: '/trang-tri-su-kien',
    label: 'Trang trí Sự Kiện',
    desc: 'Tiệc cưới, sinh nhật, khai trương & gala',
  },
]

const THEMES: { id: BrightTheme; label: string; swatch: string }[] = [
  { id: 'pearl', label: 'Ngọc Trai Vàng', swatch: '#FAF6F0' },
  { id: 'ivory', label: 'Trắng Tinh Khôi', swatch: '#FFFFFF' },
  { id: 'rose', label: 'Hồng Phấn Sương', swatch: '#FDF0EE' },
]

export default function Header() {
  const pathname = usePathname()
  const {
    siteContent,
    isAdmin,
    currentUser,
    logout,
    theme,
    setTheme,
    soundEnabled,
    setSoundEnabled,
    cart,
    wishlist,
    setCartOpen,
    setWishlistOpen,
    setOracleOpen,
  } = useStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [themeOpen, setThemeOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)

  const isServiceActive =
    pathname.startsWith('/dich-vu') ||
    pathname.startsWith('/trang-tri-gia-tien') ||
    pathname.startsWith('/trang-tri-su-kien')

  const { brand } = siteContent
  const hotlineHref = `tel:${brand.hotline.replace(/[^0-9+]/g, '')}`
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Luxury Promo Strip */}
      <div className="bg-burgundy text-burgundy-foreground text-[10px] sm:text-[11px] tracking-[0.08em] sm:tracking-[0.16em] uppercase">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-center sm:justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center justify-center gap-1.5 font-medium">
            <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#E8C98A] shrink-0" />
            <span>
              {brand.servicesText} •{' '}
              <strong className="text-[#F5DC9F] font-semibold">
                {brand.promoText}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={hotlineHref}
              className="hidden md:inline-flex items-center gap-1.5 hover:text-[#F5DC9F] transition-colors font-medium"
            >
              <Phone className="h-3 w-3" />
              <span>Hotline: {brand.hotline}</span>
            </a>

            {isAdmin ? (
              <div className="inline-flex items-center gap-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/14 hover:bg-white/24 text-[#F5DC9F] hover:text-white transition-colors font-semibold"
                >
                  <ShieldCheck className="h-3 w-3" />
                  <span>Quản trị</span>
                </Link>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="inline-flex items-center gap-1 text-white/80 hover:text-white transition-colors cursor-pointer"
                  title="Đăng xuất"
                >
                  <LogOut className="h-3 w-3" />
                  <span className="hidden sm:inline">Thoát</span>
                </button>
              </div>
            ) : currentUser ? (
              <div className="inline-flex items-center gap-2.5">
                <Link
                  href={`/tra-cuu?q=${encodeURIComponent(currentUser.phone)}`}
                  className="inline-flex items-center gap-1 text-[#F5DC9F] hover:text-white transition-colors font-semibold"
                  title="Xem đơn hàng của bạn"
                >
                  <User className="h-3 w-3" />
                  <span className="max-w-[120px] truncate">
                    {currentUser.fullName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="inline-flex items-center gap-1 text-white/80 hover:text-white transition-colors cursor-pointer"
                  title="Đăng xuất"
                >
                  <LogOut className="h-3 w-3" />
                  <span className="hidden sm:inline">Đăng xuất</span>
                </button>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2">
                <Link
                  href="/dang-nhap"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/12 hover:bg-white/22 text-[#F5DC9F] hover:text-white transition-colors font-semibold"
                >
                  <User className="h-3 w-3" />
                  <span>Đăng nhập</span>
                </Link>
                <Link
                  href="/dang-ky"
                  className="hidden sm:inline-flex items-center text-white/85 hover:text-[#F5DC9F] transition-colors font-medium"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Glass Navigation */}
      <div className="glass-light border-b border-border/80 shadow-[0_4px_24px_rgba(35,27,22,0.04)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            onClick={() => soundEnabled && sounds.playClick()}
            className="flex items-center gap-2 sm:gap-3 group shrink-0 min-w-0"
          >
            <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-full overflow-hidden border border-primary/60 bg-[#1B1612] flex items-center justify-center shadow-sm group-hover:border-primary transition-colors shrink-0">
              <img
                src="/images/novera-logo.jpg"
                alt={brand.name}
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <div className="leading-tight min-w-0">
              <div className="font-serif text-lg sm:text-2xl font-semibold tracking-[0.16em] sm:tracking-[0.22em] text-foreground truncate">
                {brand.name}
              </div>
              <div className="text-[8px] sm:text-[9px] tracking-[0.2em] sm:tracking-[0.3em] uppercase text-primary font-medium truncate">
                {brand.tagline}
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-5 2xl:gap-7">
            {NAV_LINKS.slice(0, 3).map((link) => {
              const active =
                link.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => soundEnabled && sounds.playClick()}
                  className={`whitespace-nowrap text-[11px] uppercase tracking-[0.12em] transition-colors relative py-1 ${
                    active
                      ? 'text-primary font-semibold'
                      : 'text-foreground/80 hover:text-primary'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-primary rounded-full" />
                  )}
                </Link>
              )
            })}

            {/* Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setServicesOpen((v) => !v)}
                className={`whitespace-nowrap text-[11px] uppercase tracking-[0.12em] transition-colors relative py-1 inline-flex items-center gap-1 cursor-pointer ${
                  isServiceActive
                    ? 'text-primary font-semibold'
                    : 'text-foreground/80 hover:text-primary'
                }`}
              >
                <span>Dịch vụ</span>
                <ChevronDown className="h-3.5 w-3.5" />
                {isServiceActive && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-primary rounded-full" />
                )}
              </button>

              {servicesOpen && (
                <div className="absolute left-0 top-full pt-2 w-72 z-50">
                  <div className="rounded-2xl border border-border bg-card shadow-xl p-2 space-y-1">
                    {SERVICE_LINKS.map((srv) => {
                      const active = pathname.startsWith(srv.href)
                      return (
                        <Link
                          key={srv.href}
                          href={srv.href}
                          onClick={() => {
                            if (soundEnabled) sounds.playClick()
                            setServicesOpen(false)
                          }}
                          className={`block px-3.5 py-2.5 rounded-xl transition-colors ${
                            active
                              ? 'bg-secondary text-primary'
                              : 'hover:bg-secondary/60 text-foreground'
                          }`}
                        >
                          <div className="text-xs font-semibold">
                            {srv.label}
                          </div>
                          <div className="text-[11px] text-muted-foreground mt-0.5">
                            {srv.desc}
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {NAV_LINKS.slice(3).map((link) => {
              const active = pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => soundEnabled && sounds.playClick()}
                  className={`whitespace-nowrap text-[11px] uppercase tracking-[0.12em] transition-colors relative py-1 ${
                    active
                      ? 'text-primary font-semibold'
                      : 'text-foreground/80 hover:text-primary'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-primary rounded-full" />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (soundEnabled) sounds.playClick()
                setOracleOpen(true)
              }}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-primary/40 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground text-[11px] font-medium tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap shrink-0"
              title="Tư vấn phong cách"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Tư vấn AI</span>
            </button>

            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setThemeOpen((v) => !v)}
                className="h-9 w-9 rounded-full border border-border bg-card hover:border-primary/60 flex items-center justify-center text-foreground/80 hover:text-primary transition-colors cursor-pointer"
                title="Đổi sắc độ nền sáng"
                aria-label="Đổi sắc độ nền sáng"
              >
                <Palette className="h-4 w-4" />
              </button>
              {themeOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-border bg-card shadow-xl p-2 z-50">
                  <div className="px-2.5 py-1.5 text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
                    Sắc độ tươi sáng
                  </div>
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTheme(t.id)
                        setThemeOpen(false)
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                        theme === t.id
                          ? 'bg-secondary text-primary font-semibold'
                          : 'hover:bg-secondary/60 text-foreground/80'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-primary/40 shrink-0"
                        style={{ backgroundColor: t.swatch }}
                      />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`hidden sm:flex h-9 w-9 rounded-full border items-center justify-center transition-colors cursor-pointer ${
                soundEnabled
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-card text-foreground/70 hover:text-primary'
              }`}
              title={soundEnabled ? 'Tắt âm thanh tương tác' : 'Bật âm thanh nhẹ'}
              aria-label="Âm thanh tương tác"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (soundEnabled) sounds.playClick()
                setWishlistOpen(true)
              }}
              className="relative h-9 w-9 rounded-full border border-border bg-card hover:border-primary/60 flex items-center justify-center text-foreground/80 hover:text-burgundy transition-colors cursor-pointer"
              aria-label="Danh sách yêu thích"
            >
              <Heart className="h-4 w-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-burgundy text-burgundy-foreground text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (soundEnabled) sounds.playClick()
                setCartOpen(true)
              }}
              className="relative h-9 px-3 rounded-full border border-primary/50 bg-card hover:bg-primary hover:text-primary-foreground text-foreground flex items-center gap-1.5 transition-colors cursor-pointer"
              aria-label="Giỏ hàng"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="text-xs font-semibold">{cartCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="xl:hidden h-9 w-9 rounded-full border border-border bg-card flex items-center justify-center text-foreground cursor-pointer"
              aria-label="Mở menu"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-border bg-card px-4 py-4 space-y-2">
            {NAV_LINKS.slice(0, 3).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 px-3 rounded-xl text-sm font-medium text-foreground/90 hover:bg-secondary hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="px-3 pt-1 pb-0.5 text-[10px] uppercase tracking-widest text-primary font-bold">
              Dịch vụ
            </div>
            {SERVICE_LINKS.map((srv) => (
              <Link
                key={srv.href}
                href={srv.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2 pl-5 pr-3 rounded-xl text-sm font-medium text-foreground/90 hover:bg-secondary hover:text-primary transition-colors"
              >
                {srv.label}
              </Link>
            ))}
            {NAV_LINKS.slice(3).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 px-3 rounded-xl text-sm font-medium text-foreground/90 hover:bg-secondary hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
            {isAdmin ? (
              <div className="flex items-center justify-between gap-2 pt-1">
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 px-3 rounded-xl text-sm font-semibold text-burgundy hover:bg-secondary"
                >
                  Bảng điều khiển Quản trị
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    setMobileOpen(false)
                  }}
                  className="py-2 px-3 rounded-xl text-xs font-semibold text-muted-foreground hover:text-burgundy"
                >
                  Đăng xuất
                </button>
              </div>
            ) : currentUser ? (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/60">
                <Link
                  href={`/tra-cuu?q=${encodeURIComponent(currentUser.phone)}`}
                  onClick={() => setMobileOpen(false)}
                  className="py-2 px-3 text-sm font-semibold text-primary truncate"
                >
                  Xin chào, {currentUser.fullName}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    setMobileOpen(false)
                  }}
                  className="py-2 px-3 text-xs font-semibold text-burgundy shrink-0"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/dang-nhap"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-3 rounded-xl border border-primary/40 text-center text-xs font-semibold text-primary"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/dang-ky"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-3 rounded-xl bg-secondary text-center text-xs font-semibold text-foreground"
                >
                  Đăng ký
                </Link>
              </div>
            )}
            <div className="pt-2 border-t border-border/70 flex flex-wrap items-center justify-between gap-2 sm:hidden">
              <div className="flex items-center gap-1.5">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`px-2.5 py-1.5 rounded-full text-[11px] border flex items-center gap-1.5 ${
                      theme === t.id
                        ? 'border-primary bg-secondary font-semibold text-primary'
                        : 'border-border text-foreground/80'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-primary/40"
                      style={{ backgroundColor: t.swatch }}
                    />
                    <span>{t.label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="px-3 py-1.5 rounded-full border border-border text-[11px] flex items-center gap-1.5"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-primary" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                <span>{soundEnabled ? 'Âm: Bật' : 'Âm: Tắt'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                setOracleOpen(true)
              }}
              className="w-full mt-2 py-2.5 px-4 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Tư vấn chọn trang phục</span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
