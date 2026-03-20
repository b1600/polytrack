import { daysUntil } from '../lib/format'

interface Props {
  endDate: string
  active: boolean
  closed: boolean
}

export function StatusBadge({ endDate, active, closed }: Props) {
  if (closed) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-500">
        Closed
      </span>
    )
  }

  const days = daysUntil(endDate)

  if (days <= 7 && days >= 0) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-warn/10 text-warn">
        <span className="mr-1" aria-hidden="true">⚠</span>
        Expires in {days}d
      </span>
    )
  }

  if (active) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-accent/10 text-accent">
        Active
      </span>
    )
  }

  return null
}
