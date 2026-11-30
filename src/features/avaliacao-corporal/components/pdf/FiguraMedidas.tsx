import { PERIMETROS, type Avaliacao, type Perimetro } from '../../api/avaliacao.api'
import { textos } from '../../textos'
import { fmt } from '../formato'
import { CORPO } from '../poses'

/** Onde cada medida fica no corpo (x, y na figura) e de que lado vai o rótulo. */
const PONTO: Record<Perimetro, [number, number, 'esq' | 'dir']> = {
  braco: [26, 62, 'esq'],
  antebraco: [20, 80, 'esq'],
  coxa: [42, 118, 'esq'],
  panturrilha: [40, 165, 'esq'],
  cintura: [64, 72, 'dir'],
  quadril: [66, 92, 'dir'],
}

/** O corpo de frente com as seis medidas apontadas, como no laudo do Shaped. */
export function FiguraMedidas({ a }: { a: Avaliacao }) {
  return (
    <svg viewBox="-48 0 196 200" className="h-[115mm] w-full" aria-hidden>
      <g fill="#8fd19e">
        <circle cx="50" cy="16" r="11" />
        <path d={CORPO.frente} />
      </g>
      {PERIMETROS.map((p) => {
        const [x, y, lado] = PONTO[p]
        const fimX = lado === 'esq' ? -46 : 146
        const ancora = lado === 'esq' ? 'start' : 'end'
        return (
          <g key={p}>
            <circle cx={x} cy={y} r="1.6" fill="#1f4a41" />
            <path d={`M${x} ${y}L${fimX} ${y}`} stroke="#1f4a41" strokeWidth="0.6" />
            <text
              x={fimX}
              y={y - 2}
              fontSize="7"
              fontWeight="bold"
              textAnchor={ancora}
              fill="#1e2925"
            >
              {textos.perimetros[p]}
            </text>
            <text x={fimX} y={y + 7} fontSize="6.5" textAnchor={ancora} fill="#1e2925">
              {fmt(a[p])} cm
            </text>
          </g>
        )
      })}
    </svg>
  )
}
