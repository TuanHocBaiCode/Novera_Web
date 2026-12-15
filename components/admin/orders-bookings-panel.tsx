'use client'

import { Calendar, Phone, RefreshCw, Trash2 } from 'lucide-react'
import { formatVND } from '@/lib/data'
import type {
  BookingRecord,
  BookingStatus,
  OrderRecord,
  OrderStatus,
} from '@/lib/server-records'

const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string; color: string }[] = [
  { value: 'moi', label: 'Đơn mới', color: 'bg-burgundy/12 text-burgundy' },
  { value: 'da_lien_he', label: 'Đã liên hệ', color: 'bg-amber-100 text-amber-800' },
  { value: 'da_coc', label: 'Đã đặt cọc', color: 'bg-blue-100 text-blue-800' },
  { value: 'hoan_tat', label: 'Hoàn tất', color: 'bg-emerald-100 text-emerald-800' },
  { value: 'huy', label: 'Đã hủy', color: 'bg-secondary text-muted-foreground' },
]

const BOOKING_STATUS_OPTIONS: {
  value: BookingStatus
  label: string
  color: string
}[] = [
  { value: 'moi', label: 'Lịch mới', color: 'bg-burgundy/12 text-burgundy' },
  { value: 'da_xac_nhan', label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-800' },
  { value: 'hoan_tat', label: 'Đã ghé / Xong', color: 'bg-emerald-100 text-emerald-800' },
  { value: 'huy', label: 'Đã hủy', color: 'bg-secondary text-muted-foreground' },
]

interface OrdersPanelProps {
  orders: OrderRecord[]
  onRefresh: () => void
  onUpdateStatus: (id: string, status: OrderStatus) => void
  onDelete: (id: string) => void
}

export function OrdersPanel({
  orders,
  onRefresh,
  onUpdateStatus,
  onDelete,
}: OrdersPanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold">
            Danh Sách Đơn Hàng & Đặt Thuê ({orders.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Tự động lưu mỗi khi khách đặt tại trang Thanh toán. Admin có thể cập
            nhật trạng thái xử lý ngay tại đây.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="px-4 py-2 rounded-full border border-border bg-card hover:border-primary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="p-12 rounded-3xl bg-card border border-border text-center text-sm text-muted-foreground">
          Chưa có đơn hàng nào. Khi khách đặt ở trang <strong>/thanh-toan</strong>
          , đơn sẽ xuất hiện tại đây ngay lập tức.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => {
            const st =
              ORDER_STATUS_OPTIONS.find((s) => s.value === ord.status) ||
              ORDER_STATUS_OPTIONS[0]
            return (
              <div
                key={ord.id}
                className="p-5 rounded-3xl bg-card border border-border shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/70">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-primary/12 text-primary font-mono text-xs font-bold">
                      {ord.code}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${st.color}`}>
                      {st.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(ord.createdAt).toLocaleString('vi-VN')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        onUpdateStatus(ord.id, e.target.value as OrderStatus)
                      }
                      className="px-3 py-1.5 rounded-xl bg-background border border-border text-xs font-semibold"
                    >
                      {ORDER_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDelete(ord.id)}
                      className="p-1.5 text-muted-foreground hover:text-burgundy cursor-pointer"
                      title="Xóa đơn"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <div>
                      <strong>Khách hàng:</strong> {ord.customerName}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-primary" />
                      <a
                        href={`tel:${ord.phone}`}
                        className="font-semibold text-burgundy hover:underline"
                      >
                        {ord.phone}
                      </a>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <strong>Địa chỉ / Ghi chú:</strong> {ord.address}
                    </div>
                    {ord.rentalStartDate && (
                      <div className="inline-flex items-center gap-1.5 text-xs text-primary font-semibold pt-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          Thuê: {ord.rentalStartDate} →{' '}
                          {ord.rentalEndDate || '...'}
                          {ord.eventDate ? ` (Tiệc: ${ord.eventDate})` : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 bg-secondary/40 p-3.5 rounded-2xl text-xs">
                    {ord.items.map((item, i) => (
                      <div key={i} className="flex justify-between gap-2">
                        <span>
                          <strong>{item.name}</strong> (
                          {item.mode === 'rent' ? 'Thuê' : 'Mua'} • Size{' '}
                          {item.size} × {item.quantity})
                        </span>
                        <span className="font-semibold shrink-0">
                          {formatVND(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-border/70 flex justify-between font-bold text-sm">
                      <span>
                        Tổng ({ord.paymentMethod === 'vietqr' ? 'VietQR' : 'Showroom'}
                        {ord.promoCode ? ` • ${ord.promoCode}` : ''})
                      </span>
                      <span className="text-primary">
                        {formatVND(ord.total)}
                      </span>
                    </div>
                    {ord.paymentMethod === 'vietqr' && (
                      <div className="text-burgundy font-medium">
                        Tiền cọc cần kiểm tra: {formatVND(ord.depositAmount)}
                      </div>
                    )}
                    {ord.paymentProofUrl && (
                      <div className="pt-2 border-t border-border/70 flex items-center gap-3">
                        <a
                          href={ord.paymentProofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="h-16 w-14 rounded-xl overflow-hidden border border-primary/50 bg-white shrink-0"
                          title="Bấm xem ảnh bill chuyển khoản rõ nét"
                        >
                          <img
                            src={ord.paymentProofUrl}
                            alt="Bill thanh toán"
                            className="w-full h-full object-cover"
                          />
                        </a>
                        <div className="space-y-0.5">
                          <div className="font-semibold text-emerald-700">
                            Khách đã gửi ảnh thanh toán
                          </div>
                          <a
                            href={ord.paymentProofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary underline"
                          >
                            Mở xem ảnh đầy đủ
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

interface BookingsPanelProps {
  bookings: BookingRecord[]
  onRefresh: () => void
  onUpdateStatus: (id: string, status: BookingStatus) => void
  onDelete: (id: string) => void
}

export function BookingsPanel({
  bookings,
  onRefresh,
  onUpdateStatus,
  onDelete,
}: BookingsPanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold">
            Lịch Hẹn Atelier & Số Đo CAD ({bookings.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Danh sách khách đặt lịch may đo, thử váy và chụp ảnh từ trang
            /atelier.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="px-4 py-2 rounded-full border border-border bg-card hover:border-primary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      {bookings.length === 0 ? (
        <div className="p-12 rounded-3xl bg-card border border-border text-center text-sm text-muted-foreground">
          Chưa có lịch hẹn nào. Khi khách gửi form ở trang{' '}
          <strong>/atelier</strong>, lịch hẹn kèm số đo CAD sẽ hiển thị tại đây.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {bookings.map((bk) => {
            const st =
              BOOKING_STATUS_OPTIONS.find((s) => s.value === bk.status) ||
              BOOKING_STATUS_OPTIONS[0]
            return (
              <div
                key={bk.id}
                className="p-5 rounded-3xl bg-card border border-border shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-border/70">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-primary/12 text-primary font-mono text-xs font-bold">
                      {bk.code}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${st.color}`}>
                      {st.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={bk.status}
                      onChange={(e) =>
                        onUpdateStatus(bk.id, e.target.value as BookingStatus)
                      }
                      className="px-2.5 py-1 rounded-xl bg-background border border-border text-xs font-semibold"
                    >
                      {BOOKING_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDelete(bk.id)}
                      className="p-1 text-muted-foreground hover:text-burgundy cursor-pointer"
                      title="Xóa lịch hẹn"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1 text-sm">
                  <div className="font-semibold text-foreground">
                    {bk.fullName} —{' '}
                    <a
                      href={`tel:${bk.phone}`}
                      className="text-burgundy hover:underline"
                    >
                      {bk.phone}
                    </a>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {bk.serviceType} • <strong>{bk.category}</strong>
                    {bk.visitDate ? ` • Ngày hẹn: ${bk.visitDate}` : ''}
                  </div>
                  <div className="p-2.5 rounded-xl bg-secondary/50 text-xs text-foreground/90 mt-2">
                    <strong>Số đo CAD:</strong> Cao {bk.metrics.height}cm • Ngực{' '}
                    {bk.metrics.bust}cm • Eo {bk.metrics.waist}cm • Mông{' '}
                    {bk.metrics.hip}cm (Size{' '}
                    <strong>{bk.metrics.recommendedSize}</strong>)
                  </div>
                  {bk.note && (
                    <div className="text-xs text-muted-foreground italic pt-1">
                      “{bk.note}”
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
