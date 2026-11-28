/** Contorno da pose: de frente com braços e pernas afastados, ou de lado com os braços para a frente. */
export function Silhueta({ lado, className = '' }: { lado: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 100 200" aria-hidden className={className}>
      <g fill="currentColor">
        <circle cx="50" cy="16" r="11" />
        {lado ? (
          <path d="M43 30h14l2 10h32v8H58l1 34-3 36 3 74H48l-2-62-3 62H36l3-74-3-36 2-44z" />
        ) : (
          <path d="M34 30h32l16 52-8 3-10-32v44l6 95H59l-9-72-9 72H30l6-95V53L26 85l-8-3z" />
        )}
      </g>
    </svg>
  )
}
