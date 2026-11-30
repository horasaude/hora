/** Contornos das poses para o passo a passo e a câmera (certo e errado). */
const CORPO = {
  /** De frente, braços e pernas afastados. */
  frente: 'M34 30h32l16 52-8 3-10-32v44l6 95H59l-9-72-9 72H30l6-95V53L26 85l-8-3z',
  /** De frente, braços colados e pernas juntas (errado). */
  frenteColada: 'M33 30h34l3 54-5 1-3-30v42l1 97H52l-2-72-2 72H39l1-97V55l-3 30-5-1z',
  /** De lado, só o braço da frente esticado na altura do ombro. */
  lado: 'M43 30h14l2 10h32v8H58l1 34-3 36 3 74H48l-2-62-3 62H36l3-74-3-36 2-44z',
  /** De lado com o braço abaixado e as pernas abertas (errado). */
  ladoErrado: 'M43 30h14l3 52-4 0 0 36 8 74H53l-5-58-6 58H31l6-74-2-36 0-52z',
} as const

export type Pose = keyof typeof CORPO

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
