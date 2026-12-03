// Ícones do Início: traço fino, cantos redondos, cor herdada do texto.

type P = { className?: string }
const traco = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const IconeConta = ({ className = 'size-5' }: P) => (
  <svg {...traco} className={className}>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20c.9-3.6 3.7-5.6 7-5.6s6.1 2 7 5.6" />
  </svg>
)

export const IconeEstrela = ({ className = 'size-5' }: P) => (
  <svg {...traco} className={className}>
    <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" />
  </svg>
)

export const IconeSeta = ({ className = 'size-5' }: P) => (
  <svg {...traco} className={className}>
    <path d="m9.5 6 6 6-6 6" />
  </svg>
)
