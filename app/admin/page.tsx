'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  Bell,
  Calendar,
  Check,
  ClipboardList,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Loader2,
  LogOut,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react'
import ImageUploadField from '@/components/admin/image-upload-field'
import {
  BookingsPanel,
  OrdersPanel,
} from '@/components/admin/orders-bookings-panel'
import { SiteContent } from '@/lib/content-types'
import { CategoryId, Product } from '@/lib/data'
import type {
  BookingRecord,
  BookingStatus,
  OrderRecord,
  OrderStatus,
} from '@/lib/server-records'
import { useStore } from '@/lib/store'

type TabId =
  | 'orders'
  | 'bookings'
  | 'products'
  | 'promos'
  | 'brand'
  | 'catalog'
  | 'account'

export default function AdminDashboardPage() {
  const router = useRouter()
  const { siteContent, setSiteContent, refreshAuth } = useStore()

  const [checkingAuth, setCheckingAuth] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [adminUsername, setAdminUsername] = useState('')
  const [draft, setDraft] = useState<SiteContent>(siteContent)
  const [orders, setOrders] = useState<OrderRecord[]>([])
  const [bookings, setBookings] = useState<BookingRecord[]>([])
  const [activeTab, setActiveTab] = useState<TabId>('orders')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  )

  // Account password update state
  const [newUsername, setNewUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [updatingAuth, setUpdatingAuth] = useState(false)

  useEffect(() => {
    async function init() {
      try {
        const authRes = await fetch('/api/auth/me', { cache: 'no-store' })
        const authData = await authRes.json()
        if (!authData.authenticated || authData.role !== 'admin') {
          router.replace('/dang-nhap')
          return
        }
        setAuthorized(true)
        setAdminUsername(authData.username || 'admin')
        setNewUsername(authData.username || 'admin')

        const [contentRes, ordersRes, bookingsRes] = await Promise.all([
          fetch('/api/content', { cache: 'no-store' }),
          fetch('/api/orders', { cache: 'no-store' }),
          fetch('/api/bookings', { cache: 'no-store' }),
        ])
        if (contentRes.ok) {
          const fresh = (await contentRes.json()) as SiteContent
          setDraft(fresh)
          setSiteContent(fresh)
        }
        if (ordersRes.ok) {
          const d = await ordersRes.json()
          setOrders(d.orders || [])
        }
        if (bookingsRes.ok) {
          const d = await bookingsRes.json()
          setBookings(d.bookings || [])
        }
      } finally {
        setCheckingAuth(false)
      }
    }
    init()
  }, [router, setSiteContent])

  const showToast = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 3500)
  }

  const handleSaveAll = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast('err', data.error || 'Lưu thay đổi thất bại.')
      } else {
        setSiteContent(draft)
        showToast('ok', 'Đã lưu toàn bộ thay đổi lên website!')
      }
    } catch {
      showToast('err', 'Lỗi kết nối máy chủ.')
    } finally {
      setSaving(false)
    }
  }

  const handleResetDefault = async () => {
    if (!confirm('Bạn có chắc muốn khôi phục toàn bộ nội dung về mặc định?')) {
      return
    }
    const res = await fetch('/api/content', { method: 'DELETE' })
    const data = await res.json()
    if (res.ok && data.content) {
      setDraft(data.content)
      setSiteContent(data.content)
      showToast('ok', 'Đã khôi phục dữ liệu mặc định.')
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    await refreshAuth()
    router.push('/dang-nhap')
  }

  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdatingAuth(true)
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: newUsername, password: newPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast('err', data.error || 'Không thể đổi mật khẩu.')
      } else {
        setAdminUsername(data.username)
        setNewPassword('')
        await refreshAuth()
        showToast('ok', 'Đã cập nhật tài khoản & mật khẩu Admin!')
      }
    } finally {
      setUpdatingAuth(false)
    }
  }

  const refreshOrders = async () => {
    const res = await fetch('/api/orders', { cache: 'no-store' })
    if (res.ok) {
      const d = await res.json()
      setOrders(d.orders || [])
    }
  }

  const refreshBookings = async () => {
    const res = await fetch('/api/bookings', { cache: 'no-store' })
    if (res.ok) {
      const d = await res.json()
      setBookings(d.bookings || [])
    }
  }

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    const res = await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))
      showToast('ok', 'Đã cập nhật trạng thái đơn hàng!')
    }
  }

  const deleteOrder = async (id: string) => {
    if (!confirm('Xóa đơn hàng này?')) return
    const res = await fetch(`/api/orders?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    if (res.ok) {
      setOrders((prev) => prev.filter((o) => o.id !== id))
      showToast('ok', 'Đã xóa đơn hàng.')
    }
  }

  const updateBookingStatus = async (id: string, status: BookingStatus) => {
    const res = await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b))
      )
      showToast('ok', 'Đã cập nhật trạng thái lịch hẹn!')
    }
  }

  const deleteBooking = async (id: string) => {
    if (!confirm('Xóa lịch hẹn này?')) return
    const res = await fetch(`/api/bookings?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    if (res.ok) {
      setBookings((prev) => prev.filter((b) => b.id !== id))
      showToast('ok', 'Đã xóa lịch hẹn.')
    }
  }

  // Product helpers
  const addNewProduct = () => {
    const firstCat = draft.categories[0]
    const newProd: Product = {
      id: `sp-${Date.now()}`,
      code: `NV-${draft.products.length + 1}`,
      name: 'Thiết Kế Mới NOVERA',
      category: (firstCat?.id || 'ao-cuoi') as CategoryId,
      categoryName: firstCat?.name || 'Áo Cưới',
      buyPrice: 12000000,
      rentPrice: 2500000,
      badge: 'Mới 2026',
      image: '/images/ao-cuoi.jpg',
      gallery: ['/images/ao-cuoi.jpg'],
      colors: ['Trắng Ngọc Trai'],
      sizes: ['S', 'M', 'L', 'May đo'],
      material: 'Lụa & ren cao cấp',
      craftsmanship: 'Chế tác thủ công tại Atelier NOVERA',
      description: 'Mô tả thiết kế mới...',
      featured: true,
      supportsTailoring: true,
    }
    setDraft({ ...draft, products: [newProd, ...draft.products] })
  }

  const updateProduct = (index: number, patch: Partial<Product>) => {
    const next = [...draft.products]
    const merged = { ...next[index], ...patch }
    if (patch.category) {
      const cat = draft.categories.find((c) => c.id === patch.category)
      if (cat) merged.categoryName = cat.name
    }
    if (patch.image) {
      merged.gallery = [patch.image, ...merged.gallery.filter((g) => g !== patch.image).slice(0, 2)]
    }
    next[index] = merged
    setDraft({ ...draft, products: next })
  }

  const deleteProduct = (index: number) => {
    const next = draft.products.filter((_, i) => i !== index)
    setDraft({ ...draft, products: next })
  }

  if (checkingAuth || !authorized) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center gap-2 text-muted-foreground text-sm">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span>Đang xác thực quyền quản trị...</span>
      </div>
    )
  }

  const newOrdersCount = orders.filter((o) => o.status === 'moi').length
  const newBookingsCount = bookings.filter((b) => b.status === 'moi').length

  const TABS: {
    id: TabId
    label: string
    icon: React.ComponentType<{ className?: string }>
    badge?: number
  }[] = [
    {
      id: 'orders',
      label: `Đơn hàng (${orders.length})`,
      icon: ClipboardList,
      badge: newOrdersCount,
    },
    {
      id: 'bookings',
      label: `Lịch hẹn (${bookings.length})`,
      icon: Calendar,
      badge: newBookingsCount,
    },
    { id: 'products', label: `Sản phẩm (${draft.products.length})`, icon: ShoppingBag },
    { id: 'promos', label: `Mã khuyến mãi (${draft.promoCodes.length})`, icon: Tag },
    { id: 'brand', label: 'Thương hiệu, QR & Banner', icon: ImageIcon },
    { id: 'catalog', label: 'Danh mục, Studio & Trang trí', icon: Layers },
    { id: 'account', label: 'Đánh giá & Tài khoản', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Sticky Top Admin Bar */}
      <header className="sticky top-0 z-40 glass-light border-b border-border shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-burgundy text-burgundy-foreground flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="font-serif text-xl font-bold text-foreground leading-none">
                {draft.brand.name} CMS Admin
              </div>
              <div className="text-[11px] text-muted-foreground">
                Đang đăng nhập: <strong>{adminUsername}</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="px-3.5 py-2 rounded-full border border-border bg-card hover:border-primary text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Xem website</span>
            </Link>

            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving}
              className="px-5 py-2 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>{saving ? 'Đang lưu...' : 'Lưu tất cả'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-full border border-burgundy/40 text-burgundy hover:bg-burgundy hover:text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-xl border text-xs font-semibold flex items-center gap-2 ${
            toast.type === 'ok'
              ? 'bg-emerald-600 text-white border-emerald-500'
              : 'bg-burgundy text-white border-burgundy'
          }`}
        >
          <Check className="h-4 w-4" />
          <span>{toast.msg}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Tabs Navigation */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon
            const active = activeTab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 border transition-all cursor-pointer ${
                  active
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card border-border text-foreground/80 hover:border-primary'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
                {t.badge && t.badge > 0 ? (
                  <span className="px-1.5 py-0.5 rounded-full bg-burgundy text-white text-[10px] font-bold">
                    {t.badge} mới
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        {/* TAB 0: ORDERS */}
        {activeTab === 'orders' && (
          <OrdersPanel
            orders={orders}
            onRefresh={refreshOrders}
            onUpdateStatus={updateOrderStatus}
            onDelete={deleteOrder}
          />
        )}

        {/* TAB 0B: ATELIER BOOKINGS */}
        {activeTab === 'bookings' && (
          <BookingsPanel
            bookings={bookings}
            onRefresh={refreshBookings}
            onUpdateStatus={updateBookingStatus}
            onDelete={deleteBooking}
          />
        )}

        {/* TAB 1: PRODUCTS CRUD */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold">
                  Quản Lý Sản Phẩm & Hình Ảnh
                </h2>
                <p className="text-xs text-muted-foreground">
                  Thêm mới, xóa, đổi ảnh trực tiếp từ máy tính, chỉnh giá bán &
                  giá thuê cho từng sản phẩm.
                </p>
              </div>
              <button
                type="button"
                onClick={addNewProduct}
                className="px-4 py-2.5 rounded-full bg-burgundy text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Thêm sản phẩm mới</span>
              </button>
            </div>

            <div className="space-y-4">
              {draft.products.map((prod, idx) => (
                <div
                  key={prod.id}
                  className="p-5 rounded-3xl bg-card border border-border shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/70">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-secondary text-xs font-mono font-bold text-primary">
                        {prod.code}
                      </span>
                      <span className="font-serif text-lg font-semibold">
                        {prod.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(prod.featured)}
                          onChange={(e) =>
                            updateProduct(idx, { featured: e.target.checked })
                          }
                          className="accent-[#B68942]"
                        />
                        <span>Hiện ở trang chủ</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => deleteProduct(idx)}
                        className="text-xs text-burgundy hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Tên sản phẩm</label>
                      <input
                        value={prod.name}
                        onChange={(e) =>
                          updateProduct(idx, { name: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Mã SP</label>
                      <input
                        value={prod.code}
                        onChange={(e) =>
                          updateProduct(idx, { code: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Danh mục</label>
                      <select
                        value={prod.category}
                        onChange={(e) =>
                          updateProduct(idx, {
                            category: e.target.value as CategoryId,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      >
                        {draft.categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">
                        Giá cho thuê (VNĐ)
                      </label>
                      <input
                        type="number"
                        value={prod.rentPrice}
                        onChange={(e) =>
                          updateProduct(idx, {
                            rentPrice: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">
                        Giá mua / may đo (VNĐ)
                      </label>
                      <input
                        type="number"
                        value={prod.buyPrice}
                        onChange={(e) =>
                          updateProduct(idx, {
                            buyPrice: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">
                        Nhãn nổi bật (Badge)
                      </label>
                      <input
                        value={prod.badge || ''}
                        onChange={(e) =>
                          updateProduct(idx, { badge: e.target.value })
                        }
                        placeholder="Best Seller / Mới 2026 / Độc Bản"
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">
                        Màu sắc (phân tách bằng dấu phẩy)
                      </label>
                      <input
                        value={prod.colors.join(', ')}
                        onChange={(e) =>
                          updateProduct(idx, {
                            colors: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">
                        Kích thước (phân tách bằng dấu phẩy)
                      </label>
                      <input
                        value={prod.sizes.join(', ')}
                        onChange={(e) =>
                          updateProduct(idx, {
                            sizes: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Chất liệu</label>
                      <input
                        value={prod.material}
                        onChange={(e) =>
                          updateProduct(idx, { material: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                  </div>

                  <ImageUploadField
                    label="Hình ảnh sản phẩm (Tải từ máy hoặc dán link)"
                    value={prod.image}
                    onChange={(url) => updateProduct(idx, { image: url })}
                  />

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Mô tả chi tiết</label>
                    <textarea
                      rows={2}
                      value={prod.description}
                      onChange={(e) =>
                        updateProduct(idx, { description: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: PROMO CODES */}
        {activeTab === 'promos' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold">
                  Quản Lý Mã Khuyến Mãi
                </h2>
                <p className="text-xs text-muted-foreground">
                  Chỉnh sửa phần trăm giảm giá (10% – 30% hoặc tùy chọn), thêm
                  mã mới hoặc tạm khóa mã.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    promoCodes: [
                      ...draft.promoCodes,
                      {
                        code: `NOVERA${15 + draft.promoCodes.length * 5}`,
                        percent: 15,
                        label: 'Ưu đãi sự kiện đặc biệt',
                        active: true,
                      },
                    ],
                  })
                }
                className="px-4 py-2.5 rounded-full bg-burgundy text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Thêm mã khuyến mãi</span>
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {draft.promoCodes.map((promo, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-3xl bg-card border border-border space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={promo.active}
                        onChange={(e) => {
                          const next = [...draft.promoCodes]
                          next[idx] = { ...promo, active: e.target.checked }
                          setDraft({ ...draft, promoCodes: next })
                        }}
                        className="accent-[#B68942]"
                      />
                      <span>{promo.active ? 'Đang kích hoạt' : 'Đang tắt'}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          promoCodes: draft.promoCodes.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="text-burgundy hover:underline text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Xóa</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Mã Code</label>
                      <input
                        value={promo.code}
                        onChange={(e) => {
                          const next = [...draft.promoCodes]
                          next[idx] = {
                            ...promo,
                            code: e.target.value.toUpperCase(),
                          }
                          setDraft({ ...draft, promoCodes: next })
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm font-mono font-bold uppercase"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Giảm (%)</label>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={promo.percent}
                        onChange={(e) => {
                          const next = [...draft.promoCodes]
                          next[idx] = {
                            ...promo,
                            percent: Number(e.target.value) || 0,
                          }
                          setDraft({ ...draft, promoCodes: next })
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm font-bold text-primary"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Mô tả ưu đãi</label>
                    <input
                      value={promo.label}
                      onChange={(e) => {
                        const next = [...draft.promoCodes]
                        next[idx] = { ...promo, label: e.target.value }
                        setDraft({ ...draft, promoCodes: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: BRAND SETTINGS & HERO SLIDES */}
        {activeTab === 'brand' && (
          <div className="space-y-8">
            <div className="p-6 rounded-3xl bg-card border border-border space-y-4">
              <h2 className="font-serif text-2xl font-semibold">
                Thông Tin Thương Hiệu & Liên Hệ
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { key: 'name' as const, label: 'Tên thương hiệu' },
                  { key: 'tagline' as const, label: 'Dòng phụ (Tagline)' },
                  { key: 'servicesText' as const, label: 'Dịch vụ chính' },
                  { key: 'promoText' as const, label: 'Tiêu đề khuyến mãi' },
                  { key: 'hotline' as const, label: 'Hotline' },
                  { key: 'zaloUrl' as const, label: 'Link Zalo' },
                  { key: 'address' as const, label: 'Địa chỉ Showroom' },
                  { key: 'hours' as const, label: 'Giờ mở cửa' },
                  { key: 'email' as const, label: 'Email' },
                ].map((f) => (
                  <div key={f.key} className="space-y-1">
                    <label className="text-xs font-semibold">{f.label}</label>
                    <input
                      value={draft.brand[f.key]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          brand: { ...draft.brand, [f.key]: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Tiêu đề Tuyên ngôn (Manifesto)
                  </label>
                  <input
                    value={draft.brand.manifestoTitle}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        brand: {
                          ...draft.brand,
                          manifestoTitle: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Nội dung giới thiệu thương hiệu
                  </label>
                  <textarea
                    rows={3}
                    value={draft.brand.manifestoDescription}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        brand: {
                          ...draft.brand,
                          manifestoDescription: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
                <ImageUploadField
                  label="Ảnh Poster Thương Hiệu"
                  value={draft.brand.posterImage}
                  onChange={(url) =>
                    setDraft({
                      ...draft,
                      brand: { ...draft.brand, posterImage: url },
                    })
                  }
                />
              </div>
            </div>

            {/* VietQR Bank & Telegram Notification Settings */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-3xl bg-card border border-border space-y-4">
                <div className="flex items-center gap-2">
                  <QrCode className="h-5 w-5 text-primary" />
                  <h2 className="font-serif text-2xl font-semibold">
                    Tài Khoản Ngân Hàng (VietQR Đặt Cọc)
                  </h2>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Mã ngân hàng (VD: MB, VCB, TCB, ACB, BIDV)
                    </label>
                    <input
                      value={draft.brand.bankId}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          brand: {
                            ...draft.brand,
                            bankId: e.target.value.toUpperCase(),
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm font-mono uppercase"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Tỷ lệ đặt cọc (%)
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      value={draft.brand.depositPercent}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          brand: {
                            ...draft.brand,
                            depositPercent: Number(e.target.value) || 30,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Số tài khoản</label>
                    <input
                      value={draft.brand.bankAccountNo}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          brand: {
                            ...draft.brand,
                            bankAccountNo: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Tên chủ tài khoản (không dấu)
                    </label>
                    <input
                      value={draft.brand.bankAccountName}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          brand: {
                            ...draft.brand,
                            bankAccountName: e.target.value.toUpperCase(),
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-card border border-border space-y-4">
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  <h2 className="font-serif text-2xl font-semibold">
                    Thông Báo Đơn Mới Qua Telegram
                  </h2>
                </div>
                <p className="text-xs text-muted-foreground">
                  Tùy chọn: điền Bot Token & Chat ID để nhận tin nhắn ngay trên
                  điện thoại mỗi khi có khách đặt đơn hoặc đặt lịch Atelier.
                </p>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Telegram Bot Token
                    </label>
                    <input
                      value={draft.brand.telegramBotToken || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          brand: {
                            ...draft.brand,
                            telegramBotToken: e.target.value,
                          },
                        })
                      }
                      placeholder="123456:ABC-DEF..."
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Telegram Chat ID
                    </label>
                    <input
                      value={draft.brand.telegramChatId || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          brand: {
                            ...draft.brand,
                            telegramChatId: e.target.value,
                          },
                        })
                      }
                      placeholder="-100123456789 hoặc ID cá nhân"
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Slides */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold">
                  Banner Hero Trang Chủ ({draft.heroSlides.length} slide)
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      heroSlides: [
                        ...draft.heroSlides,
                        {
                          id: `slide-${Date.now()}`,
                          eyebrow: 'BỘ SƯU TẬP MỚI',
                          title: 'Tiêu Đề Banner Mới',
                          subtitle: 'Mô tả ngắn về chương trình hoặc bộ sưu tập.',
                          image: '/images/ao-cuoi.jpg',
                          ctaPrimaryLabel: 'Khám phá ngay',
                          ctaPrimaryHref: '/san-pham',
                          ctaSecondaryLabel: 'Đặt lịch hẹn',
                          ctaSecondaryHref: '/atelier',
                        },
                      ],
                    })
                  }
                  className="px-4 py-2 rounded-full bg-burgundy text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Thêm slide</span>
                </button>
              </div>

              {draft.heroSlides.map((s, idx) => (
                <div
                  key={s.id}
                  className="p-5 rounded-3xl bg-card border border-border space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-primary">
                      Slide #{idx + 1}
                    </span>
                    {draft.heroSlides.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            heroSlides: draft.heroSlides.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="text-xs text-burgundy hover:underline cursor-pointer"
                      >
                        Xóa slide
                      </button>
                    )}
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Nhãn nhỏ phía trên</label>
                      <input
                        value={s.eyebrow}
                        onChange={(e) => {
                          const next = [...draft.heroSlides]
                          next[idx] = { ...s, eyebrow: e.target.value }
                          setDraft({ ...draft, heroSlides: next })
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Tiêu đề lớn</label>
                      <input
                        value={s.title}
                        onChange={(e) => {
                          const next = [...draft.heroSlides]
                          next[idx] = { ...s, title: e.target.value }
                          setDraft({ ...draft, heroSlides: next })
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Mô tả phụ</label>
                    <textarea
                      rows={2}
                      value={s.subtitle}
                      onChange={(e) => {
                        const next = [...draft.heroSlides]
                        next[idx] = { ...s, subtitle: e.target.value }
                        setDraft({ ...draft, heroSlides: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <ImageUploadField
                    label="Ảnh Banner Slide"
                    value={s.image}
                    onChange={(url) => {
                      const next = [...draft.heroSlides]
                      next[idx] = { ...s, image: url }
                      setDraft({ ...draft, heroSlides: next })
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CATEGORIES & STUDIO SERVICES */}
        {activeTab === 'catalog' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold">
                5 Dòng Sản Phẩm Chủ Lực
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {draft.categories.map((c, idx) => (
                  <div
                    key={c.id}
                    className="p-5 rounded-3xl bg-card border border-border space-y-3"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold">Tên dòng</label>
                        <input
                          value={c.name}
                          onChange={(e) => {
                            const next = [...draft.categories]
                            next[idx] = { ...c, name: e.target.value }
                            setDraft({ ...draft, categories: next })
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold">
                          Giá thuê từ (VNĐ)
                        </label>
                        <input
                          type="number"
                          value={c.startingRent}
                          onChange={(e) => {
                            const next = [...draft.categories]
                            next[idx] = {
                              ...c,
                              startingRent: Number(e.target.value) || 0,
                            }
                            setDraft({ ...draft, categories: next })
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Mô tả</label>
                      <textarea
                        rows={2}
                        value={c.description}
                        onChange={(e) => {
                          const next = [...draft.categories]
                          next[idx] = { ...c, description: e.target.value }
                          setDraft({ ...draft, categories: next })
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <ImageUploadField
                      label="Ảnh đại diện dòng sản phẩm"
                      value={c.image}
                      onChange={(url) => {
                        const next = [...draft.categories]
                        next[idx] = { ...c, image: url }
                        setDraft({ ...draft, categories: next })
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold">
                Dịch Vụ Studio (Makeup • Concept • Ngoại Cảnh)
              </h2>
              <div className="space-y-4">
                {draft.studioServices.map((srv, idx) => (
                  <div
                    key={srv.id}
                    className="p-5 rounded-3xl bg-card border border-border space-y-3"
                  >
                    <div className="grid md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold">Tên dịch vụ</label>
                        <input
                          value={srv.name}
                          onChange={(e) => {
                            const next = [...draft.studioServices]
                            next[idx] = { ...srv, name: e.target.value }
                            setDraft({ ...draft, studioServices: next })
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold">Giá hiển thị</label>
                        <input
                          value={srv.priceFrom}
                          onChange={(e) => {
                            const next = [...draft.studioServices]
                            next[idx] = { ...srv, priceFrom: e.target.value }
                            setDraft({ ...draft, studioServices: next })
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold">Nhãn (Tag)</label>
                        <input
                          value={srv.tag}
                          onChange={(e) => {
                            const next = [...draft.studioServices]
                            next[idx] = { ...srv, tag: e.target.value }
                            setDraft({ ...draft, studioServices: next })
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Mô tả dịch vụ</label>
                      <textarea
                        rows={2}
                        value={srv.summary}
                        onChange={(e) => {
                          const next = [...draft.studioServices]
                          next[idx] = { ...srv, summary: e.target.value }
                          setDraft({ ...draft, studioServices: next })
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <ImageUploadField
                      label="Ảnh dịch vụ"
                      value={srv.image}
                      onChange={(url) => {
                        const next = [...draft.studioServices]
                        next[idx] = { ...srv, image: url }
                        setDraft({ ...draft, studioServices: next })
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Decor Gia Tiên Packages */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold">
                  Gói Dịch Vụ Trang Trí Gia Tiên ({draft.decorGiaTien.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      decorGiaTien: [
                        ...draft.decorGiaTien,
                        {
                          id: `gt-${Date.now()}`,
                          name: 'Gói Gia Tiên Mới',
                          tag: 'Thiết kế riêng',
                          priceFrom: 'Từ 6.500.000đ',
                          summary: 'Mô tả gói trang trí gia tiên...',
                          highlights: ['Hạng mục 1', 'Hạng mục 2'],
                          image: '/images/gia-tien.jpg',
                        },
                      ],
                    })
                  }
                  className="px-4 py-2 rounded-full bg-burgundy text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Thêm gói Gia Tiên</span>
                </button>
              </div>
              <div className="space-y-4">
                {draft.decorGiaTien.map((pkg, idx) => (
                  <div
                    key={pkg.id}
                    className="p-5 rounded-3xl bg-card border border-border space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-primary">
                        {pkg.name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            decorGiaTien: draft.decorGiaTien.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="text-xs text-burgundy hover:underline cursor-pointer"
                      >
                        Xóa gói
                      </button>
                    </div>
                    <div className="grid md:grid-cols-3 gap-3">
                      <input
                        value={pkg.name}
                        onChange={(e) => {
                          const next = [...draft.decorGiaTien]
                          next[idx] = { ...pkg, name: e.target.value }
                          setDraft({ ...draft, decorGiaTien: next })
                        }}
                        placeholder="Tên gói"
                        className="px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                      <input
                        value={pkg.priceFrom}
                        onChange={(e) => {
                          const next = [...draft.decorGiaTien]
                          next[idx] = { ...pkg, priceFrom: e.target.value }
                          setDraft({ ...draft, decorGiaTien: next })
                        }}
                        placeholder="Giá từ..."
                        className="px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                      <input
                        value={pkg.tag}
                        onChange={(e) => {
                          const next = [...draft.decorGiaTien]
                          next[idx] = { ...pkg, tag: e.target.value }
                          setDraft({ ...draft, decorGiaTien: next })
                        }}
                        placeholder="Nhãn nổi bật"
                        className="px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={pkg.summary}
                      onChange={(e) => {
                        const next = [...draft.decorGiaTien]
                        next[idx] = { ...pkg, summary: e.target.value }
                        setDraft({ ...draft, decorGiaTien: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                    <ImageUploadField
                      label="Ảnh minh họa gói Gia Tiên"
                      value={pkg.image}
                      onChange={(url) => {
                        const next = [...draft.decorGiaTien]
                        next[idx] = { ...pkg, image: url }
                        setDraft({ ...draft, decorGiaTien: next })
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Decor Sự Kiện Packages */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold">
                  Gói Dịch Vụ Trang Trí Sự Kiện ({draft.decorSuKien.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      decorSuKien: [
                        ...draft.decorSuKien,
                        {
                          id: `sk-${Date.now()}`,
                          name: 'Gói Trang Trí Sự Kiện Mới',
                          tag: 'Concept riêng',
                          priceFrom: 'Từ 5.000.000đ',
                          summary: 'Mô tả gói trang trí sự kiện...',
                          highlights: ['Hạng mục 1', 'Hạng mục 2'],
                          image: '/images/su-kien.jpg',
                        },
                      ],
                    })
                  }
                  className="px-4 py-2 rounded-full bg-burgundy text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Thêm gói Sự Kiện</span>
                </button>
              </div>
              <div className="space-y-4">
                {draft.decorSuKien.map((pkg, idx) => (
                  <div
                    key={pkg.id}
                    className="p-5 rounded-3xl bg-card border border-border space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-primary">
                        {pkg.name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            decorSuKien: draft.decorSuKien.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="text-xs text-burgundy hover:underline cursor-pointer"
                      >
                        Xóa gói
                      </button>
                    </div>
                    <div className="grid md:grid-cols-3 gap-3">
                      <input
                        value={pkg.name}
                        onChange={(e) => {
                          const next = [...draft.decorSuKien]
                          next[idx] = { ...pkg, name: e.target.value }
                          setDraft({ ...draft, decorSuKien: next })
                        }}
                        placeholder="Tên gói"
                        className="px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                      <input
                        value={pkg.priceFrom}
                        onChange={(e) => {
                          const next = [...draft.decorSuKien]
                          next[idx] = { ...pkg, priceFrom: e.target.value }
                          setDraft({ ...draft, decorSuKien: next })
                        }}
                        placeholder="Giá từ..."
                        className="px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                      <input
                        value={pkg.tag}
                        onChange={(e) => {
                          const next = [...draft.decorSuKien]
                          next[idx] = { ...pkg, tag: e.target.value }
                          setDraft({ ...draft, decorSuKien: next })
                        }}
                        placeholder="Nhãn nổi bật"
                        className="px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={pkg.summary}
                      onChange={(e) => {
                        const next = [...draft.decorSuKien]
                        next[idx] = { ...pkg, summary: e.target.value }
                        setDraft({ ...draft, decorSuKien: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                    <ImageUploadField
                      label="Ảnh minh họa gói Sự Kiện"
                      value={pkg.image}
                      onChange={(url) => {
                        const next = [...draft.decorSuKien]
                        next[idx] = { ...pkg, image: url }
                        setDraft({ ...draft, decorSuKien: next })
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: TESTIMONIALS & ADMIN ACCOUNT */}
        {activeTab === 'account' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold">
                  Đánh Giá Khách Hàng
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      testimonials: [
                        ...draft.testimonials,
                        {
                          id: `testi-${Date.now()}`,
                          name: 'Khách hàng mới',
                          role: 'Thuê Áo cưới & Makeup',
                          quote: 'Trải nghiệm tuyệt vời tại NOVERA!',
                        },
                      ],
                    })
                  }
                  className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Thêm đánh giá</span>
                </button>
              </div>

              {draft.testimonials.map((t, idx) => (
                <div
                  key={t.id}
                  className="p-4 rounded-2xl bg-card border border-border space-y-3"
                >
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      value={t.name}
                      onChange={(e) => {
                        const next = [...draft.testimonials]
                        next[idx] = { ...t, name: e.target.value }
                        setDraft({ ...draft, testimonials: next })
                      }}
                      placeholder="Tên khách hàng"
                      className="px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                    <input
                      value={t.role}
                      onChange={(e) => {
                        const next = [...draft.testimonials]
                        next[idx] = { ...t, role: e.target.value }
                        setDraft({ ...draft, testimonials: next })
                      }}
                      placeholder="Dịch vụ đã dùng"
                      className="px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={t.quote}
                    onChange={(e) => {
                      const next = [...draft.testimonials]
                      next[idx] = { ...t, quote: e.target.value }
                      setDraft({ ...draft, testimonials: next })
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        testimonials: draft.testimonials.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="text-xs text-burgundy hover:underline cursor-pointer"
                  >
                    Xóa đánh giá này
                  </button>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 space-y-5">
              <form
                onSubmit={handleUpdateAccount}
                className="p-6 rounded-3xl bg-card border border-border space-y-4"
              >
                <h2 className="font-serif text-2xl font-semibold">
                  Đổi Tài Khoản / Mật Khẩu Admin
                </h2>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Tên đăng nhập</label>
                  <input
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Mật khẩu mới (tối thiểu 6 ký tự)
                  </label>
                  <input
                    required
                    minLength={6}
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Nhập mật khẩu mới"
                    className="w-full px-3.5 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={updatingAuth}
                  className="w-full py-3 rounded-full bg-burgundy text-burgundy-foreground text-xs uppercase tracking-widest font-semibold cursor-pointer"
                >
                  {updatingAuth ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                </button>
              </form>

              <div className="p-6 rounded-3xl bg-secondary/60 border border-border space-y-3">
                <h3 className="font-semibold text-sm text-foreground">
                  Khôi phục dữ liệu mặc định
                </h3>
                <p className="text-xs text-muted-foreground">
                  Đưa toàn bộ nội dung, sản phẩm và mã khuyến mãi về trạng thái
                  ban đầu của NOVERA.
                </p>
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="px-4 py-2 rounded-full border border-burgundy/40 text-burgundy text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-burgundy hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Khôi phục mặc định</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
