'use client'

import { useRef, useState } from 'react'
import { CheckCircle2, ImagePlus, Loader2, Upload } from 'lucide-react'

interface PaymentProofUploaderProps {
  orderId: string
  orderCode: string
  initialUrl?: string
  onUploaded?: (url: string) => void
}

export default function PaymentProofUploader({
  orderId,
  orderCode,
  initialUrl,
  onUploaded,
}: PaymentProofUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [proofUrl, setProofUrl] = useState(initialUrl || '')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('orderId', orderId)
      formData.append('orderCode', orderCode)
      formData.append('file', file)

      const res = await fetch('/api/orders/proof', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Tải ảnh thất bại. Vui lòng thử lại.')
      } else if (data.url) {
        setProofUrl(data.url)
        onUploaded?.(data.url)
      }
    } catch {
      setError('Lỗi kết nối khi tải ảnh. Vui lòng thử lại.')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="rounded-3xl border border-primary/35 bg-background/80 p-5 space-y-4 text-left">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ImagePlus className="h-4 w-4 text-primary shrink-0" />
          <span className="text-xs uppercase tracking-wider font-bold text-foreground">
            Ảnh xác nhận thanh toán (Bill chuyển khoản)
          </span>
        </div>
        {proofUrl && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Đã gửi</span>
          </span>
        )}
      </div>

      {proofUrl ? (
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <a
            href={proofUrl}
            target="_blank"
            rel="noreferrer"
            className="block w-36 h-44 rounded-2xl overflow-hidden border border-border bg-white shadow-xs shrink-0"
          >
            <img
              src={proofUrl}
              alt="Ảnh xác nhận thanh toán"
              className="w-full h-full object-cover"
            />
          </a>
          <div className="space-y-2.5 text-xs text-muted-foreground">
            <p className="text-emerald-700 font-semibold">
              Cảm ơn bạn! Ảnh bill chuyển khoản đã được gửi tới NOVERA để xác
              nhận cọc nhanh nhất.
            </p>
            <p>
              Bạn có thể bấm vào ảnh để xem rõ hoặc chọn lại nếu muốn đổi ảnh
              khác.
            </p>
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="px-4 py-2 rounded-full border border-border bg-card hover:border-primary text-xs font-semibold text-foreground inline-flex items-center gap-1.5 cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? 'Đang tải lên...' : 'Đổi ảnh khác'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Sau khi chuyển khoản thành công, bạn hãy tải ảnh chụp màn hình giao
            dịch lên đây để nhân viên xác nhận đơn <strong>{orderCode}</strong>{' '}
            ngay lập tức.
          </p>
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="w-full py-3 px-4 rounded-2xl border-2 border-dashed border-primary/45 bg-card hover:bg-secondary/60 text-xs font-semibold text-primary flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span>
              {uploading
                ? 'Đang tải ảnh bill lên...'
                : 'Chọn ảnh chụp màn hình thanh toán từ máy / điện thoại'}
            </span>
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />

      {error && <p className="text-xs text-burgundy font-medium">{error}</p>}
    </div>
  )
}
