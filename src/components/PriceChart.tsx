import { useState, useEffect, useRef, useCallback } from 'react'
import { fetchPriceHistory } from '../lib/api'
import type { PricePoint } from '../lib/api'
import { formatPct } from '../lib/format'

const DAYS_OPTIONS = [1, 7, 30] as const
type Days = typeof DAYS_OPTIONS[number]

interface Props {
  tokenId: string
  label: string
  color: string
}

interface HoverState {
  x: number         // SVG x coordinate
  point: PricePoint
}

function Sparkline({ points, color, label, width = 560, height = 160 }: {
  points: PricePoint[]
  color: string
  label: string
  width?: number
  height?: number
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [hover, setHover] = useState<HoverState | null>(null)

  if (points.length < 2) return null

  const pad = { top: 12, right: 12, bottom: 28, left: 40 }
  const w = width - pad.left - pad.right
  const h = height - pad.top - pad.bottom

  const minT = points[0].t
  const maxT = points[points.length - 1].t
  const prices = points.map((p) => p.p)
  const minP = Math.max(0, Math.min(...prices) - 0.05)
  const maxP = Math.min(1, Math.max(...prices) + 0.05)

  const xOf = (t: number) => ((t - minT) / (maxT - minT || 1)) * w + pad.left
  const yOf = (p: number) => pad.top + h - ((p - minP) / (maxP - minP || 1)) * h

  const polyline = points.map((pt) => `${xOf(pt.t)},${yOf(pt.p)}`).join(' ')
  const fillPath =
    `M${xOf(minT)},${yOf(minP)} ` +
    points.map((pt) => `L${xOf(pt.t)},${yOf(pt.p)}`).join(' ') +
    ` L${xOf(maxT)},${yOf(minP)} Z`

  const yTicks = [0, 0.25, 0.5, 0.75, 1].filter((v) => v >= minP - 0.01 && v <= maxP + 0.01)
  const xTickCount = 4
  const xTicks = Array.from({ length: xTickCount }, (_, i) =>
    minT + ((maxT - minT) / (xTickCount - 1)) * i
  )

  const fmtTime = (ts: number) => {
    const d = new Date(ts * 1000)
    const span = maxT - minT
    if (span <= 86400) return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const fmtTooltipTime = (ts: number) => {
    const d = new Date(ts * 1000)
    const span = maxT - minT
    if (span <= 86400) {
      return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    }
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    // Convert client coords to SVG viewBox coords
    const scaleX = width / rect.width
    const svgX = (e.clientX - rect.left) * scaleX
    // Convert SVG x → timestamp
    const t = minT + ((svgX - pad.left) / w) * (maxT - minT)
    // Find nearest point
    let nearest = points[0]
    let minDist = Infinity
    for (const pt of points) {
      const d = Math.abs(pt.t - t)
      if (d < minDist) { minDist = d; nearest = pt }
    }
    setHover({ x: xOf(nearest.t), point: nearest })
  }, [points, minT, maxT, w, width, pad.left, xOf])

  const tooltipX = hover ? hover.x : 0
  const tooltipY = hover ? yOf(hover.point.p) : 0
  // Flip tooltip to left if too close to right edge
  const tooltipRight = hover && tooltipX > width * 0.65

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      className="w-full cursor-crosshair"
      role="img"
      aria-label={`Price chart for ${label}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHover(null)}
    >
      <defs>
        <linearGradient id={`fill-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* Y gridlines */}
      {yTicks.map((v) => (
        <g key={v}>
          <line x1={pad.left} y1={yOf(v)} x2={pad.left + w} y2={yOf(v)} stroke="#e5e7eb" strokeWidth="1" />
          <text x={pad.left - 6} y={yOf(v) + 4} textAnchor="end" fontSize="10" fill="#9ca3af">
            {formatPct(v)}
          </text>
        </g>
      ))}

      {/* Fill + line */}
      <path d={fillPath} fill={`url(#fill-${color.replace('#', '')})`} />
      <polyline points={polyline} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

      {/* Last price dot (hidden during hover) */}
      {!hover && (
        <circle cx={xOf(points[points.length - 1].t)} cy={yOf(points[points.length - 1].p)} r="3.5" fill={color} />
      )}

      {/* X axis labels */}
      {xTicks.map((t, i) => (
        <text key={i} x={xOf(t)} y={height - 6} textAnchor="middle" fontSize="10" fill="#9ca3af">
          {fmtTime(t)}
        </text>
      ))}

      {/* Hover crosshair */}
      {hover && (
        <g>
          {/* Vertical line */}
          <line
            x1={hover.x} y1={pad.top}
            x2={hover.x} y2={pad.top + h}
            stroke={color} strokeWidth="1" strokeDasharray="3 2" opacity="0.6"
          />
          {/* Dot at price */}
          <circle cx={hover.x} cy={tooltipY} r="4.5" fill="white" stroke={color} strokeWidth="2" />

          {/* Tooltip box */}
          <g transform={`translate(${tooltipRight ? hover.x - 8 : hover.x + 8}, ${Math.max(pad.top, tooltipY - 32)})`}>
            <rect
              x={tooltipRight ? -112 : 0}
              y={0}
              width={110}
              height={36}
              rx="5" ry="5"
              fill="#1A1A2E"
              opacity="0.88"
            />
            <text
              x={tooltipRight ? -57 : 55}
              y={14}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="white"
            >
              {formatPct(hover.point.p)}
            </text>
            <text
              x={tooltipRight ? -57 : 55}
              y={27}
              textAnchor="middle"
              fontSize="9"
              fill="#9ca3af"
            >
              {fmtTooltipTime(hover.point.t)}
            </text>
          </g>
        </g>
      )}
    </svg>
  )
}

export function PriceChart({ tokenId, label, color }: Props) {
  const [days, setDays] = useState<Days>(7)
  const [points, setPoints] = useState<PricePoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hoverPrice, setHoverPrice] = useState<number | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetchPriceHistory(tokenId, days)
      .then(setPoints)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [tokenId, days])

  const current = hoverPrice ?? (points.length > 0 ? points[points.length - 1].p : null)
  const first = points.length > 0 ? points[0].p : null
  const change = current !== null && first !== null ? current - first : null

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold" style={{ color }}>{label}</span>
          {current !== null && (
            <span className="text-sm font-bold text-text">{formatPct(current)}</span>
          )}
          {change !== null && (
            <span className={`text-xs font-medium ${change >= 0 ? 'text-accent' : 'text-warn'}`}>
              {change >= 0 ? '+' : ''}{(change * 100).toFixed(1)}pp
            </span>
          )}
        </div>
        <div className="flex gap-1">
          {DAYS_OPTIONS.map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-2 py-0.5 text-xs rounded font-medium transition ${
                days === d ? 'bg-primary text-white' : 'text-gray-400 hover:text-text'
              }`}
            >
              {d === 1 ? '1D' : d === 7 ? '7D' : '30D'}
            </button>
          ))}
        </div>
      </div>

      <div
        className="bg-gray-50 rounded-lg overflow-hidden"
        style={{ minHeight: 160 }}
        onMouseLeave={() => setHoverPrice(null)}
      >
        {loading && (
          <div className="flex items-center justify-center h-40 text-xs text-gray-400 animate-pulse">Loading chart…</div>
        )}
        {!loading && error && (
          <div className="flex items-center justify-center h-40 text-xs text-warn">{error}</div>
        )}
        {!loading && !error && points.length < 2 && (
          <div className="flex items-center justify-center h-40 text-xs text-gray-400">Not enough data</div>
        )}
        {!loading && !error && points.length >= 2 && (
          <Sparkline
            points={points}
            color={color}
            label={label}
          />
        )}
      </div>
    </div>
  )
}
