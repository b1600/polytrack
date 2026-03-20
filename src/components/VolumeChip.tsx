import { formatVolume } from '../lib/format'

interface Props {
  volume24hr: number
  liquidityNum: number
}

export function VolumeChip({ volume24hr, liquidityNum }: Props) {
  return (
    <div className="flex items-center gap-3 text-xs text-gray-500 mt-3">
      <div className="flex items-center gap-1">
        <span
          className="inline-block w-2.5 h-2.5 rounded-full bg-accent shrink-0"
          aria-hidden="true"
        />
        <span className="font-medium text-accent">{formatVolume(volume24hr)}</span>
        <span>24h vol</span>
      </div>
      <div className="flex items-center gap-1">
        <span
          className="inline-block w-2.5 h-2.5 rounded-sm bg-sky shrink-0"
          aria-hidden="true"
        />
        <span className="font-medium text-sky">{formatVolume(liquidityNum)}</span>
        <span>liquidity</span>
      </div>
    </div>
  )
}
