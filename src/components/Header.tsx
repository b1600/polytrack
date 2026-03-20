import { SearchBar } from './SearchBar'

interface Props {
  searchQuery: string
  onSearchChange: (value: string) => void
  searchLoading?: boolean
}

export function Header({ searchQuery, onSearchChange, searchLoading }: Props) {
  return (
    <header className="bg-surface border-b border-gray-100 sticky top-0 z-10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xl font-black tracking-tight" style={{ color: '#0072B2' }}>
            Poly
          </span>
          <span className="text-xl font-black tracking-tight text-text">Track</span>
        </div>
        <div className="flex-1 flex justify-center">
          <SearchBar
            value={searchQuery}
            onChange={onSearchChange}
            loading={searchLoading}
          />
        </div>
        <div className="w-24 shrink-0 hidden sm:block" />
      </div>
    </header>
  )
}
