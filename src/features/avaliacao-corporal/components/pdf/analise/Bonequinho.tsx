import type { Regioes } from '@/domain/analiseCorporal'
import { analise } from '../../../textosAnalise'

const t = analise.regiao
const kg = (n: number) =>
  `${n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}kg`

/** Silhueta cinza de frente (braços um pouco abertos), desenhada para o laudo. */
function Silhueta() {
  return (
    <svg
      viewBox="0 0 120 220"
      className="absolute top-[6px] left-1/2 h-[200px] -translate-x-1/2"
      aria-hidden
    >
      <g fill="#d9dedc">
        <circle cx="60" cy="18" r="13" />
        <rect x="54" y="30" width="12" height="8" rx="3" />
        <path d="M36 40 Q60 34 84 40 L88 104 Q60 112 32 104 Z" />
        <path d="M36 42 L22 98 L28 100 L42 56 Z" />
        <path d="M84 42 L98 98 L92 100 L78 56 Z" />
        <path d="M33 104 Q46 110 58 108 L56 210 L44 210 Z" />
        <path d="M87 104 Q74 110 62 108 L64 210 L76 210 Z" />
      </g>
    </svg>
  )
}

function Valor({ rotulo, valor, className }: { rotulo: string; valor: number; className: string }) {
  return (
    <p className={`absolute text-[9px] leading-tight text-suave ${className}`}>
      {rotulo}
      <span className="block text-[12px] text-tinta">{kg(valor)}</span>
    </p>
  )
}

/** Bonequinho com os 5 valores por região (iguais dos dois lados, pela distribuição do corpo). */
export function Bonequinho({ titulo, r }: { titulo: string; r: Regioes }) {
  return (
    <div className="flex-1">
      <p className="mb-[4px] text-[12px] text-tinta">{titulo}</p>
      <div className="relative h-[215px] rounded-[4px] bg-[#f1f3f2]">
        <Silhueta />
        <Valor rotulo={t.bracoD} valor={r.braco} className="top-[12px] left-[10px]" />
        <Valor rotulo={t.bracoE} valor={r.braco} className="top-[12px] right-[10px] text-right" />
        <Valor
          rotulo={t.tronco}
          valor={r.tronco}
          className="top-[88px] left-1/2 -translate-x-1/2 text-center"
        />
        <Valor rotulo={t.pernaD} valor={r.perna} className="bottom-[12px] left-[10px]" />
        <Valor
          rotulo={t.pernaE}
          valor={r.perna}
          className="bottom-[12px] right-[10px] text-right"
        />
      </div>
    </div>
  )
}
