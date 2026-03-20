import { useState } from 'react'
import { Header } from './components/Header'
import { TopMarketsPanel } from './components/TopMarketsPanel'
import { MarketGrid } from './components/MarketGrid'
import { MarketModal } from './components/MarketModal'
import { useSearch } from './hooks/useSearch'
import type { MarketFilter } from './lib/api'
import type { Market } from './types/market'

const FILTER_OPTIONS: { value: MarketFilter; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'closed', label: 'Closed' },
  { value: 'all', label: 'All' },
]

function FilterToggle({ filter, onChange }: { filter: MarketFilter; onChange: (v: MarketFilter) => void }) {
  return (
    <div className="flex items-center gap-1 bg-gray-100 rounded-full p-1" role="group" aria-label="Market filter">
      {FILTER_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          aria-pressed={filter === opt.value}
          className={`px-3 py-1 text-xs font-medium rounded-full transition ${
            filter === opt.value ? 'bg-surface text-primary shadow-sm' : 'text-gray-500 hover:text-text'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<MarketFilter>('active')
  const [selectedMarket, setSelectedMarket] = useState<Market | null>(null)
  const isSearchMode = searchQuery.trim().length > 0
  const { markets: searchResults, loading: searchLoading, error: searchError } = useSearch(searchQuery, filter)

  return (
    <div className="min-h-screen bg-bg">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchLoading={isSearchMode && searchLoading}
      />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          {isSearchMode ? (
            <div>
              <h2 className="text-lg font-bold text-text">
                Search results for &ldquo;{searchQuery}&rdquo;
              </h2>
              {!searchLoading && !searchError && (
                <p className="text-xs text-gray-400">
                  {searchResults.length} market{searchResults.length !== 1 ? 's' : ''} found
                </p>
              )}
            </div>
          ) : (
            <div>
              <h2 className="text-lg font-bold text-text">Top 10 Markets</h2>
              <p className="text-xs text-gray-400">Sorted by 24h volume</p>
            </div>
          )}
          <FilterToggle filter={filter} onChange={setFilter} />
        </div>

        {isSearchMode ? (
          <MarketGrid
            markets={searchResults}
            loading={searchLoading}
            error={searchError}
            emptyMessage={`No markets found for "${searchQuery}".`}
            onSelect={setSelectedMarket}
          />
        ) : (
          <TopMarketsPanel filter={filter} onSelect={setSelectedMarket} />
        )}
      </main>

      <footer className="text-center py-6 text-xs text-gray-400">
        Data from{' '}
        <a href="https://polymarket.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          Polymarket
        </a>{' '}
        via Gamma API
      </footer>

      {selectedMarket && (
        <MarketModal market={selectedMarket} onClose={() => setSelectedMarket(null)} />
      )}
    </div>
  )
}
