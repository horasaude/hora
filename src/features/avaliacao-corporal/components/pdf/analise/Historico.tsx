import { analisar } from '@/domain/analiseCorporal'
import type { Avaliacao } from '../../../api/avaliacao.api'
import { analise } from '../../../textosAnalise'

type Linha = { rotulo: string; valores: number[] }

const dataCurta = (dia: string) => {
  const [a, m, d] = dia.split('-')
  return `${d}.${m}.${a?.slice(2)}`
}

/** Pontos ligados por linha, com o número em cima (como no histórico do laudo). */
function Pontos({ valores }: { valores: number[] }) {
  const n = valores.length
  const x = (i: number) => (n === 1 ? 50 : 6 + (i * 88) / (n - 1))
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="h-[34px] w-full" aria-hidden>
      <polyline
        points={valores.map((_, i) => `${x(i)},16`).join(' ')}
        fill="none"
        stroke="#1e2925"
        strokeWidth="0.4"
      />
      {valores.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy="16" r="1" fill="#1e2925" />
          <text x={x(i)} y="9" textAnchor="middle" fontSize="5" fill="#1e2925">
            {Math.round(v)}
          </text>
        </g>
      ))}
    </svg>
  )
}

/** Peso, músculo esquelético e massa de gordura das últimas avaliações (até 6). */
export function Historico({ lista }: { lista: Avaliacao[] }) {
  const ultimas = [...lista].sort((a, b) => a.dia.localeCompare(b.dia)).slice(-6)
  const an = ultimas.map((a) => analisar(a.peso, a.altura_cm, a.gordura_pct))
  const linhas: Linha[] = [
    { rotulo: 'Peso (kg)', valores: ultimas.map((a) => a.peso) },
    { rotulo: 'Massa muscular esquelética (kg)', valores: an.map((x) => x.musculo) },
    { rotulo: 'Massa de gordura (kg)', valores: an.map((x) => x.gordura.valor) },
  ]
  return (
    <div>
      <p className="mb-[4px] text-[13px] text-tinta">{analise.historico}</p>
      {linhas.map((l) => (
        <div key={l.rotulo} className="flex items-center border-b border-[#e3e7e5]">
          <p className="w-[150px] shrink-0 bg-[#f1f3f2] px-[6px] py-[10px] text-[10px]">
            {l.rotulo}
          </p>
          <Pontos valores={l.valores} />
        </div>
      ))}
      <div className="ml-[150px] flex justify-around text-[8px] text-suave">
        {ultimas.map((a) => (
          <span key={a.id}>{dataCurta(a.dia)}</span>
        ))}
      </div>
    </div>
  )
}
