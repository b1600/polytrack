import type { Market } from '../types/market'

export interface PricePoint { t: number; p: number }

export async function fetchPriceHistory(tokenId: string, days = 7): Promise<PricePoint[]> {
  const fidelity = days <= 1 ? 1 : days <= 7 ? 60 : 1440
  const res = await fetch(`/clob/prices-history?market=${tokenId}&interval=max&fidelity=${fidelity}`)
  if (!res.ok) throw new Error(`CLOB error: ${res.status}`)
  const data = await res.json() as { history: PricePoint[] }
  const cutoff = Date.now() / 1000 - days * 86400
  return data.history.filter((pt) => pt.t >= cutoff)
}

export type MarketFilter = 'active' | 'closed' | 'all'

const BASE_URL = '/api'

function filterParams(filter: MarketFilter): Record<string, boolean> {
  // The API's `active` flag doesn't exclude closed markets, so we always
  // request active=true and apply closed filtering client-side.
  if (filter === 'closed') return { closed: true }
  return { active: true }
}

function applyClientFilter(markets: Market[], filter: MarketFilter): Market[] {
  if (filter === 'active') return markets.filter((m) => !m.closed)
  if (filter === 'closed') return markets.filter((m) => m.closed)
  return markets
}

async function fetchMarkets(params: Record<string, string | number | boolean>): Promise<Market[]> {
  const searchParams = new URLSearchParams(
    Object.entries(params).map(([k, v]) => [k, String(v)])
  )
  const res = await fetch(`${BASE_URL}/markets?${searchParams}`)
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`)
  }
  const data = await res.json()
  return (data as Market[]).map((m) => ({
    ...m,
    outcomes: typeof m.outcomes === 'string' ? JSON.parse(m.outcomes) : m.outcomes,
    outcomePrices: typeof m.outcomePrices === 'string' ? JSON.parse(m.outcomePrices) : m.outcomePrices,
  }))
}

export async function fetchTopMarkets(filter: MarketFilter = 'active'): Promise<Market[]> {
  // Fetch more than 10 to account for client-side filtering
  const data = await fetchMarkets({
    limit: 50,
    order: 'volume24hr',
    ascending: false,
    ...filterParams(filter),
  })
  return applyClientFilter(data, filter).slice(0, 10)
}

const ALIASES: Record<string, string[]> = {
  btc: ['bitcoin'],
  eth: ['ethereum'],
  sol: ['solana'],
  xrp: ['ripple'],
  doge: ['dogecoin'],
  bnb: ['binance'],
  usa: ['united states', 'america'],
  us: ['united states'],
  uk: ['united kingdom', 'britain'],
}

function expandTerms(terms: string[]): string[][] {
  return terms.map((t) => [t, ...(ALIASES[t] ?? [])])
}

export async function searchMarkets(query: string, filter: MarketFilter = 'active'): Promise<Market[]> {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return []

  const expanded = expandTerms(terms)

  const all = await fetchMarkets({
    limit: 500,
    order: 'volume24hr',
    ascending: false,
    ...filterParams(filter),
  })

  return applyClientFilter(all, filter)
    .filter((m) => {
      const haystack = (m.question + ' ' + ((m as { slug?: string }).slug ?? '')).toLowerCase()
      // Every term (or one of its aliases) must appear in the haystack
      return expanded.every((variants) => variants.some((v) => haystack.includes(v)))
    })
    .slice(0, 20)
}
