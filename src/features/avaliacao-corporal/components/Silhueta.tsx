import { CORPO, type Pose } from './poses'

export type { Pose }

type Props = { pose: Pose; className?: string; children?: React.ReactNode }

export function Silhueta({ pose, className = '', children }: Props) {
  return (
    <svg viewBox="0 0 100 200" aria-hidden className={className}>
      <g fill="currentColor">
        <circle cx="50" cy="16" r="11" />
        <path d={CORPO[pose]} />
      </g>
      {children}
    </svg>
  )
}
