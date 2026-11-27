import type { ReactNode } from 'react'
import { Cartao, EtiquetaBrilho, type TomBrilho } from '@/components/ui'
import type { Faixa, Indicador } from '@/domain/composicao'
import { textos } from '../textos'
import { fmt } from './formato'

const TOM: Record<Faixa, TomBrilho> = { adequado: 'verde', atencao: 'dourado', risco: 'coral' }

/** Diferença para a avaliação anterior: "-4,1" ou "+3,6". */
export function Diferenca({
  agora,
  antes,
  casas = 1,
}: {
  agora: number
  antes?: number
  casas?: number
}) {
  if (antes === undefined) return null
  const d = agora - antes
  if (Math.abs(d) < 10 ** -casas / 2) return null
  return (
    <span className="rounded-full bg-[#f1f4f1] px-2 py-0.5 text-[12px] text-suave">
      {d > 0 ? '+' : ''}
      {fmt(d, casas)}
    </span>
  )
}

export function Bloco({
  titulo,
  children,
  className = '',
}: {
  titulo: string
  children: ReactNode
  className?: string
}) {
  return (
    <Cartao className={`flex flex-col gap-3 ${className}`}>
      <h3 className="text-[17px] font-bold text-verde-escuro">{titulo}</h3>
      {children}
    </Cartao>
  )
}

export function Linha({
  rotulo,
  valor,
  extra,
}: {
  rotulo: string
  valor: string
  extra?: ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-linha/60 py-2 text-sm last:border-0">
      <span>{rotulo}</span>
      <span className="flex items-center gap-2 font-bold">
        {valor}
        {extra}
      </span>
    </div>
  )
}

export function LinhaIndicador({
  rotulo,
  indicador,
  unidade = '',
  casas = 1,
}: {
  rotulo: string
  indicador: Indicador
  unidade?: string
  casas?: number
}) {
  return (
    <Linha
      rotulo={rotulo}
      valor={`${fmt(indicador.valor, casas)}${unidade}`}
      extra={
        <EtiquetaBrilho tom={TOM[indicador.faixa]}>{textos.faixa[indicador.faixa]}</EtiquetaBrilho>
      }
    />
  )
}

/** Nota de 0 a 100 num anel simples. */
export function Nota({ valor, antes }: { valor: number; antes?: number }) {
  const r = 42
  const volta = 2 * Math.PI * r
  return (
    <div className="flex items-center gap-4">
      <svg
        viewBox="0 0 100 100"
        className="h-24 w-24 shrink-0"
        role="img"
        aria-label={`${valor} de 100`}
      >
        <circle cx="50" cy="50" r={r} fill="none" stroke="#eef1ef" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="#6f9582"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${(valor / 100) * volta} ${volta}`}
          transform="rotate(-90 50 50)"
        />
        <text x="50" y="57" textAnchor="middle" className="fill-verde-escuro text-[24px] font-bold">
          {valor}
        </text>
      </svg>
      <div className="flex flex-col gap-1 text-sm text-suave">
        <Diferenca agora={valor} antes={antes} casas={0} />
        <p>{textos.laudo.notaAjuda}</p>
      </div>
    </div>
  )
}
