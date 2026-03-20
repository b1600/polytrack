import type { Market } from '../types/market'
import { ProbabilityBar } from './ProbabilityBar'
import { VolumeChip } from './VolumeChip'
import { StatusBadge } from './StatusBadge'
import { formatDate } from '../lib/format'

interface Props {
  market: Market
  onClick?: () => void
}

export function MarketCard({ market, onClick }: Props) {
  const outcomes = market.outcomes ?? []
  const prices = market.outcomePrices ?? []

  const displayOutcomes = outcomes.slice(0, 4).map((label, i) => ({
    label,
    probability: parseFloat(prices[i] ?? '0'),
  }))

  return (
    <article
      className="bg-surface rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md hover:border-primary/20 transition-all duration-200 flex flex-col cursor-pointer"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick?.() }}
    >
      <div className="flex items-start gap-3 mb-3">
        {market.image && (
          <img
            src={market.image}
            alt=""
            className="w-10 h-10 rounded-lg object-cover shrink-0 border border-gray-100"
            onError={(e) => {
              ;(e.currentTarget as HTMLImageElement).style.display = 'none'
            }}
          />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold text-text leading-snug line-clamp-2">
              {market.question}
            </h3>
            <StatusBadge
              endDate={market.endDate}
              active={market.active}
              closed={market.closed}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">Ends {formatDate(market.endDate)}</p>
        </div>
      </div>

      <div className="flex-1">
        {displayOutcomes.map((outcome, i) => (
          <ProbabilityBar
            key={outcome.label}
            label={outcome.label}
            probability={outcome.probability}
            index={i}
          />
        ))}
      </div>

      <VolumeChip volume24hr={market.volume24hr ?? 0} liquidityNum={market.liquidityNum ?? 0} />
    </article>
  )
}
