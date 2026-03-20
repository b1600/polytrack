import type { Market } from '../types/market'
import { MarketCard } from './MarketCard'

interface Props {
  markets: Market[]
  loading?: boolean
  error?: string | null
  emptyMessage?: string
  onSelect?: (market: Market) => void
}

export function MarketGrid({ markets, loading, error, emptyMessage, onSelect }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="bg-surface rounded-xl border border-gray-100 p-4 animate-pulse h-52"
          >
            <div className="flex gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-gray-100 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-100 rounded w-full" />
                <div className="h-3 bg-gray-100 rounded w-4/5" />
              </div>
            </div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-100 rounded w-full" />
              <div className="h-4 bg-gray-100 rounded w-full" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-16 text-center">
        <div>
          <p className="text-warn font-medium mb-1">Error loading markets</p>
          <p className="text-sm text-gray-500">{error}</p>
        </div>
      </div>
    )
  }

  if (markets.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-center">
        <p className="text-gray-400 text-sm">{emptyMessage ?? 'No markets found.'}</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {markets.map((market) => (
        <MarketCard key={market.id} market={market} onClick={() => onSelect?.(market)} />
      ))}
    </div>
  )
}
