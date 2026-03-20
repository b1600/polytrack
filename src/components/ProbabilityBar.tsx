import { formatPct } from '../lib/format'

interface Props {
  label: string
  probability: number
  index: number
}

export function ProbabilityBar({ label, probability, index }: Props) {
  const isYes = label.toLowerCase() === 'yes'
  const isNo = label.toLowerCase() === 'no'

  const barColor = isYes
    ? 'bg-primary'
    : isNo
    ? 'bg-secondary'
    : index === 0
    ? 'bg-primary'
    : index === 1
    ? 'bg-secondary'
    : index === 2
    ? 'bg-accent'
    : 'bg-sky'

  const textColor = isYes
    ? 'text-primary'
    : isNo
    ? 'text-secondary'
    : index === 0
    ? 'text-primary'
    : index === 1
    ? 'text-secondary'
    : index === 2
    ? 'text-accent'
    : 'text-sky'

  const Icon = () => {
    if (isYes || index === 0) {
      return (
        <span
          className={`inline-block w-3 h-3 rounded-full mr-1.5 shrink-0 ${barColor}`}
          aria-label="circle icon"
        />
      )
    }
    return (
      <span
        className={`inline-block w-3 h-3 rounded-sm mr-1.5 shrink-0 ${barColor}`}
        aria-label="square icon"
      />
    )
  }

  const pct = Math.max(0, Math.min(1, probability))

  return (
    <div className="mb-2">
      <div className="flex items-center justify-between mb-0.5">
        <div className="flex items-center min-w-0">
          <Icon />
          <span className="text-xs font-medium text-text truncate">{label}</span>
        </div>
        <span className={`text-xs font-bold ml-2 shrink-0 ${textColor}`}>
          {formatPct(pct)}
        </span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2" role="progressbar" aria-valuenow={Math.round(pct * 100)} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={`h-2 rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${pct * 100}%` }}
        />
      </div>
    </div>
  )
}
