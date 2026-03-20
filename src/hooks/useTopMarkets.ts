import { useState, useEffect, useCallback } from 'react'
import { fetchTopMarkets } from '../lib/api'
import type { MarketFilter } from '../lib/api'
import type { Market } from '../types/market'

export function useTopMarkets(filter: MarketFilter) {
  const [markets, setMarkets] = useState<Market[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchTopMarkets(filter)
      setMarkets(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch markets')
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    load()
  }, [load])

  return { markets, loading, error, refresh: load }
}
