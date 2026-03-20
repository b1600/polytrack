import { useTopMarkets } from '../hooks/useTopMarkets'
import type { MarketFilter } from '../lib/api'
import type { Market } from '../types/market'
import { MarketGrid } from './MarketGrid'

interface Props {
  filter: MarketFilter
  onSelect: (market: Market) => void
}

export function TopMarketsPanel({ filter, onSelect }: Props) {
  const { markets, loading, error } = useTopMarkets(filter)
  return <MarketGrid markets={markets} loading={loading} error={error} onSelect={onSelect} />
}
