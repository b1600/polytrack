import { useState, useEffect } from 'react'
import { searchMarkets } from '../lib/api'
import type { MarketFilter } from '../lib/api'
import type { Market } from '../types/market'

export function useSearch(query: string, filter: MarketFilter) {
  const [markets, setMarkets] = useState<Market[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!query.trim()) {
      setMarkets([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const timer = setTimeout(async () => {
      try {
        const data = await searchMarkets(query, filter)
        setMarkets(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed')
      } finally {
        setLoading(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query, filter])

  return { markets, loading, error }
}
