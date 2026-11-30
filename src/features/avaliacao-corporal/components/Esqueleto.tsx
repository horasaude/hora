import type { Leitura } from '../hooks/useLeituraAoVivo'

/** Ligações entre os pontos do corpo (MediaPipe Pose): tronco, braços e pernas. */
const LIGACOES = [
  [11, 12],
  [11, 23],
  [12, 24],
  [23, 24],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [23, 25],
  [25, 27],
  [24, 26],
  [26, 28],
] as const

const VISIVEL = 0.5

/** As linhas do corpo por cima da câmera: brancas enquanto ajusta, verdes quando a pose está certa. */
export function Esqueleto({ leitura }: { leitura: Leitura }) {
  const { pontos: p, largura, altura, motivo } = leitura
  const cor = motivo ? '#ffffff' : '#4ade80'
  const visiveis = p.map((x, i) => ({ ...x, i })).filter((x) => x.i >= 11 && x.v >= VISIVEL)
  return (
    <svg
      viewBox={`0 0 ${largura} ${altura}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {LIGACOES.map(([a, b]) => {
        const pa = p[a]
        const pb = p[b]
        if (!pa || !pb || pa.v < VISIVEL || pb.v < VISIVEL) return null
        return (
          <line
            key={`${a}-${b}`}
            x1={pa.x}
            y1={pa.y}
            x2={pb.x}
            y2={pb.y}
            stroke={cor}
            strokeWidth={altura / 160}
            strokeLinecap="round"
          />
        )
      })}
      {visiveis.map((x) => (
        <circle key={x.i} cx={x.x} cy={x.y} r={altura / 110} fill="#4ade80" stroke="#ffffff" />
      ))}
    </svg>
  )
}
