'use client'

import { useRef, useState } from 'react'
import { Loader2, Upload } from 'lucide-react'

interface ImageUploadFieldProps {
  label: string
  value: string
  onChange: (url: string) => void
}

export default function ImageUploadField({
  label,
  value,
  onChange,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Tải ảnh thất bại.')
      } else if (data.url) {
        onChange(data.url)
      }
    } catch {
      setError('Lỗi kết nối khi tải ảnh.')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-foreground">{label}</label>
      <div className="flex items-center gap-3">
        <div className="h-16 w-14 rounded-xl overflow-hidden border border-border bg-secondary shrink-0">
          {value ? (
            <img
              src={value}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : null}
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/images/... hoặc https://..."
              className="flex-1 px-3 py-2 rounded-xl bg-background border border-border text-xs focus:outline-none focus:border-primary"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="px-3.5 py-2 rounded-xl bg-secondary hover:bg-primary hover:text-primary-foreground border border-border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? 'Đang tải...' : 'Tải ảnh lên'}</span>
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
          </div>
          {error && <p className="text-[11px] text-burgundy">{error}</p>}
        </div>
      </div>
    </div>
  )
}
