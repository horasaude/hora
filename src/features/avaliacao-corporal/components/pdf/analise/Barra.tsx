import { posicaoNaEscala } from '@/domain/analiseCorporal'

type Escala = { marcas: readonly number[]; normal: readonly number[] }

const pct = (v: number) => `${(v * 100).toFixed(2)}%`
const br = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })

/** Cabeçalho ABAIXO | NORMAL | ACIMA sobre a régua. */
export function FaixasTopo({ escala, t }: { escala: Escala; t: [string, string, string] }) {
  const a = posicaoNaEscala(escala.normal[0] ?? 0, escala.marcas)
  const b = posicaoNaEscala(escala.normal[1] ?? 0, escala.marcas)
  return (
    <div className="ml-[150px] flex text-center text-[9px] text-suave">
      <span className="bg-[#f4f6f5] py-[2px]" style={{ width: pct(a) }}>
        {t[0]}
      </span>
      <span className="bg-[#e7ecea] py-[2px]" style={{ width: pct(b - a) }}>
        {t[1]}
      </span>
      <span className="flex-1 bg-[#d5dcd9] py-[2px]">{t[2]}</span>
    </div>
  )
}

type Props = {
  rotulo: string
  sub?: string
  unidade: string
  valor: number
  posicao: number
  escala: Escala
}

/** Uma linha: rótulo, marcas e a barra até o valor (verde escuro), com o número no fim. */
export function Barra({ rotulo, sub, unidade, valor, posicao, escala }: Props) {
  const p = posicaoNaEscala(posicao, escala.marcas)
  return (
    <div className="flex items-end border-b border-[#e3e7e5] py-[5px]">
      <div className="w-[150px] shrink-0 pr-2 leading-tight">
        <p className="text-[11px]">
          {rotulo} <span className="text-[9px] text-suave">({unidade})</span>
        </p>
        {sub && <p className="text-[8px] text-suave">{sub}</p>}
      </div>
      <div className="flex-1">
        <div className="flex justify-between text-[7.5px] text-suave">
          {escala.marcas.map((m) => (
            <span key={m}>{br(m)}</span>
          ))}
        </div>
        <div className="relative mt-[2px] h-[16px]">
          <div
            className="absolute top-[4px] left-0 h-[7px] rounded-r-sm bg-verde-escuro"
            style={{ width: pct(p) }}
          />
          <span
            className="absolute top-[1px] text-[11px] font-bold"
            style={{ left: `calc(${pct(Math.min(p, 0.86))} + 6px)` }}
          >
            {br(valor)}
          </span>
        </div>
      </div>
    </div>
  )
}
