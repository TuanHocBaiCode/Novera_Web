'use client'

import { Info, Ruler } from 'lucide-react'
import { sounds } from '@/lib/sound'
import { useStore } from '@/lib/store'

export interface BodyMetrics {
  height: number // cm (150 - 195)
  bust: number // cm (75 - 115)
  waist: number // cm (55 - 95)
  hip: number // cm (80 - 118)
}

interface AtelierMannequinProps {
  metrics: BodyMetrics
  onChange: (next: BodyMetrics) => void
}

export function recommendSize(m: BodyMetrics): string {
  if (m.bust <= 82 && m.waist <= 64) return 'XS'
  if (m.bust <= 86 && m.waist <= 68) return 'S'
  if (m.bust <= 92 && m.waist <= 74) return 'M'
  if (m.bust <= 98 && m.waist <= 80) return 'L'
  return 'XL / May đo riêng'
}

const PRESETS: { label: string; metrics: BodyMetrics }[] = [
  { label: 'Thanh mảnh', metrics: { height: 160, bust: 82, waist: 62, hip: 88 } },
  { label: 'Chuẩn Á Đông', metrics: { height: 165, bust: 86, waist: 66, hip: 92 } },
  { label: 'Dáng Cao', metrics: { height: 172, bust: 90, waist: 68, hip: 96 } },
  { label: 'Chú Rể / Vest', metrics: { height: 176, bust: 98, waist: 80, hip: 98 } },
]

export default function AtelierMannequin({
  metrics,
  onChange,
}: AtelierMannequinProps) {
  const { soundEnabled } = useStore()

  const cx = 150
  const shoulderW = Math.max(58, Math.min(126, 68 + (metrics.bust - 75) * 1.15))
  const bustW = Math.max(54, Math.min(118, 60 + (metrics.bust - 75) * 1.25))
  const waistW = Math.max(40, Math.min(108, 46 + (metrics.waist - 55) * 1.35))
  const hipW = Math.max(58, Math.min(124, 62 + (metrics.hip - 80) * 1.3))

  const hFactor = Math.max(0.86, Math.min(1.16, metrics.height / 168))
  const headY = 48 * (2 - hFactor)
  const shoulderY = headY + 26
  const bustY = shoulderY + 30 * hFactor
  const waistY = bustY + 36 * hFactor
  const hipY = waistY + 36 * hFactor
  const feetY = hipY + 86 * hFactor

  const suggested = recommendSize(metrics)

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-[0_12px_40px_rgba(35,27,22,0.05)] relative overflow-hidden">
      {/* Subtle bright drafting grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#b6894214_1px,transparent_1px),linear-gradient(to_bottom,#b6894214_1px,transparent_1px)] bg-[size:18px_18px] pointer-events-none" />

      <div className="relative space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">
              Bản Vẽ Số Đo CAD
            </h3>
          </div>
          <span className="text-[10px] font-semibold bg-primary/12 text-primary border border-primary/30 px-2.5 py-0.5 rounded-full">
            Gợi ý: Size {suggested}
          </span>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => {
            const active =
              metrics.height === p.metrics.height &&
              metrics.bust === p.metrics.bust &&
              metrics.waist === p.metrics.waist
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  if (soundEnabled) sounds.playSweep()
                  onChange(p.metrics)
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-medium border transition-all cursor-pointer ${
                  active
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-background/80 border-border text-foreground/80 hover:border-primary'
                }`}
              >
                {p.label}
              </button>
            )
          })}
        </div>

        {/* Bright Pearl SVG Canvas */}
        <div className="relative aspect-[3/4] w-full max-w-[290px] mx-auto rounded-2xl border border-primary/25 bg-gradient-to-b from-[#FFFDF9] to-secondary/70 p-4 flex items-center justify-center overflow-hidden shadow-inner">
          <div className="absolute inset-x-0 h-[1.5px] bg-primary/35 animate-scanner pointer-events-none" />

          <svg viewBox="0 0 300 400" className="w-full h-full fill-none">
            {/* Guide lines */}
            <line
              x1="150"
              y1="16"
              x2="150"
              y2="384"
              stroke="#B68942"
              strokeOpacity="0.25"
              strokeDasharray="3 3"
            />
            <line
              x1="24"
              y1={bustY}
              x2="276"
              y2={bustY}
              stroke="#B68942"
              strokeOpacity="0.22"
              strokeDasharray="3 3"
            />
            <line
              x1="24"
              y1={waistY}
              x2="276"
              y2={waistY}
              stroke="#B68942"
              strokeOpacity="0.22"
              strokeDasharray="3 3"
            />
            <line
              x1="24"
              y1={hipY}
              x2="276"
              y2={hipY}
              stroke="#B68942"
              strokeOpacity="0.22"
              strokeDasharray="3 3"
            />

            {/* Height ruler */}
            <g stroke="#9A7032" fill="#9A7032" fontSize="8">
              <line x1="30" y1={headY - 14} x2="30" y2={feetY + 8} strokeOpacity="0.6" />
              <line x1="25" y1={headY - 14} x2="35" y2={headY - 14} strokeOpacity="0.6" />
              <line x1="25" y1={feetY + 8} x2="35" y2={feetY + 8} strokeOpacity="0.6" />
              <text
                x="14"
                y={(headY + feetY) / 2}
                transform={`rotate(-90 22 ${(headY + feetY) / 2})`}
                fontWeight="600"
              >
                CAO: {metrics.height} cm
              </text>
            </g>

            {/* Head & Neck */}
            <ellipse
              cx={cx}
              cy={headY}
              rx="13"
              ry="16"
              stroke="#B68942"
              strokeWidth="1.8"
            />
            <line x1="146" y1={headY + 16} x2="146" y2={shoulderY} stroke="#B68942" />
            <line x1="154" y1={headY + 16} x2="154" y2={shoulderY} stroke="#B68942" />

            {/* Symmetrical Couture Contour */}
            <path
              d={`
                M 150 ${shoulderY}
                L ${cx - shoulderW / 2} ${shoulderY + 4}
                C ${cx - shoulderW / 2} ${shoulderY + 8}, ${cx - bustW / 2} ${bustY - 10}, ${cx - bustW / 2} ${bustY}
                Q ${cx - bustW / 2} ${bustY + 16}, ${cx - waistW / 2} ${waistY}
                Q ${cx - waistW / 2} ${waistY + 16}, ${cx - hipW / 2} ${hipY}
                L ${cx - 26} ${feetY}
                M 150 ${shoulderY}
                L ${cx + shoulderW / 2} ${shoulderY + 4}
                C ${cx + shoulderW / 2} ${shoulderY + 8}, ${cx + bustW / 2} ${bustY - 10}, ${cx + bustW / 2} ${bustY}
                Q ${cx + bustW / 2} ${bustY + 16}, ${cx + waistW / 2} ${waistY}
                Q ${cx + waistW / 2} ${waistY + 16}, ${cx + hipW / 2} ${hipY}
                L ${cx + 26} ${feetY}
              `}
              stroke="#9A7032"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Measurement labels */}
            {[
              { y: bustY, w: bustW, text: `Ngực ${metrics.bust}cm` },
              { y: waistY, w: waistW, text: `Eo ${metrics.waist}cm` },
              { y: hipY, w: hipW, text: `Mông ${metrics.hip}cm` },
            ].map((row) => (
              <g key={row.text}>
                <line
                  x1={cx - row.w / 2}
                  y1={row.y}
                  x2={cx + row.w / 2}
                  y2={row.y}
                  stroke="#7A1824"
                  strokeOpacity="0.6"
                  strokeWidth="1.2"
                />
                <rect
                  x={cx - 32}
                  y={row.y - 8}
                  width="64"
                  height="15"
                  rx="7"
                  fill="#FFFFFF"
                  stroke="#B68942"
                  strokeOpacity="0.45"
                />
                <text
                  x={cx}
                  y={row.y + 2.5}
                  textAnchor="middle"
                  fill="#231B16"
                  fontSize="8"
                  fontWeight="600"
                >
                  {row.text}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="p-3 rounded-2xl bg-secondary/70 border border-border flex items-start gap-2.5 text-xs text-muted-foreground">
          <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <span>
            Thông số được cập nhật trực tiếp theo thời gian thực để nghệ nhân
            NOVERA dựng rập chuẩn xác cho từng dáng người.
          </span>
        </div>
      </div>
    </div>
  )
}
