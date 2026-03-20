import { useEffect } from 'react'
import type { Market } from '../types/market'
import { ProbabilityBar } from './ProbabilityBar'
import { VolumeChip } from './VolumeChip'
import { StatusBadge } from './StatusBadge'
import { PriceChart } from './PriceChart'
import { formatDate } from '../lib/format'

const OUTCOME_COLORS = ['#0072B2', '#E69F00', '#009E73', '#56B4E9']

interface Props {
  market: Market
  onClose: () => void
}

function parseTokenIds(raw: string | undefined): string[] {
  if (!raw) return []
  try {
    return JSON.parse(raw) as string[]
  } catch {
    return []
  }
}

export function MarketModal({ market, onClose }: Props) {
  const outcomes = market.outcomes ?? []
  const prices = market.outcomePrices ?? []
  const tokenIds = parseTokenIds(market.clobTokenIds)

  const displayOutcomes = outcomes.slice(0, 4).map((label, i) => ({
    label,
    probability: parseFloat(prices[i] ?? '0'),
    tokenId: tokenIds[i] ?? '',
    color: OUTCOME_COLORS[i],
  }))

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={market.question}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative bg-surface rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-surface rounded-t-2xl border-b border-gray-100 px-6 py-4 flex items-start gap-3">
          {market.image && (
            <img
              src={market.image}
              alt=""
              className="w-12 h-12 rounded-xl object-cover shrink-0 border border-gray-100"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-base font-bold text-text leading-snug">{market.question}</h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="shrink-0 text-gray-400 hover:text-text transition"
              >
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <StatusBadge endDate={market.endDate} active={market.active} closed={market.closed} />
              <span className="text-xs text-gray-400">Ends {formatDate(market.endDate)}</span>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Probabilities */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Probabilities</h3>
            {displayOutcomes.map((o, i) => (
              <ProbabilityBar key={o.label} label={o.label} probability={o.probability} index={i} />
            ))}
          </div>

          {/* Volume / liquidity */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Volume & Liquidity</h3>
            <VolumeChip volume24hr={market.volume24hr ?? 0} liquidityNum={market.liquidityNum ?? 0} />
          </div>

          {/* Price charts */}
          {displayOutcomes.filter((o) => o.tokenId).length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">Price History</h3>
              <div className="space-y-6">
                {displayOutcomes
                  .filter((o) => o.tokenId)
                  .map((o) => (
                    <PriceChart key={o.tokenId} tokenId={o.tokenId} label={o.label} color={o.color} />
                  ))}
              </div>
            </div>
          )}

          {/* Description */}
          {market.description && (
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Resolution Criteria</h3>
              <p className="text-xs text-gray-500 leading-relaxed whitespace-pre-line">
                {market.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
