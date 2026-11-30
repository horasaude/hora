import type { ReactNode } from 'react'
import { faixaNaRegua, posicaoNaRegua, type Regua } from '@/domain/reguas'
import { fmt } from '../formato'

/** Cor de cada faixa pelo nome: bom em verde, atenção em ocre, risco em coral. */
function corDaFaixa(rotulo: string): string {
  if (/Adequado|Eutrofia|Baixo risco/.test(rotulo)) return '#8fd19e'
  if (/Alto|Obesidade|Inadequado/.test(rotulo)) return '#f4a38b'
  return '#f3d48a'
}

/** Folha A4 do laudo. */
export function Folha({ children }: { children: ReactNode }) {
  return (
    <section className="laudo-folha flex flex-col gap-[3mm] bg-white p-[10mm] text-[11px] text-tinta">
      {children}
    </section>
  )
}

export function Cartao({ titulo, children }: { titulo?: string; children: ReactNode }) {
  return (
    <div className="rounded-[12px] border border-[#e3e7e5] p-[4mm]">
      {titulo && <p className="mb-[3mm] text-[14px] font-bold text-verde-escuro">{titulo}</p>}
      {children}
    </div>
  )
}

type PropsRegua = { titulo: string; valor: number; unidade?: string; casas?: number; regua: Regua }

/** Indicador com a régua colorida, os cortes e a marca do valor. */
export function LinhaRegua({ titulo, valor, unidade = '', casas = 1, regua }: PropsRegua) {
  const limites = [regua.min, ...regua.cortes, regua.max]
  const pos = (v: number) => `${posicaoNaRegua(regua, v) * 100}%`
  const largura = (i: number) =>
    `${(posicaoNaRegua(regua, limites[i + 1] ?? 0) - posicaoNaRegua(regua, limites[i] ?? 0)) * 100}%`
  return (
    <div className="flex flex-col gap-[2mm]">
      <p className="text-[13px]">
        <b>{titulo}:</b> {fmt(valor, casas)}
        {unidade}
      </p>
      <div className="relative pt-[4mm]">
        {regua.cortes.map((c) => (
          <span
            key={c}
            className="absolute top-0 -translate-x-1/2 text-[9px]"
            style={{ left: pos(c) }}
          >
            {fmt(c, casas)}
          </span>
        ))}
        <div className="flex h-[6mm] overflow-hidden rounded-full">
          {regua.rotulos.map((r, i) => (
            <span
              key={r}
              className="grid place-items-center text-[9px] font-bold"
              style={{ background: corDaFaixa(r), width: largura(i) }}
            >
              {r}
            </span>
          ))}
        </div>
        <span
          className="absolute top-[3mm] h-[8mm] w-[3px] -translate-x-1/2 rounded bg-verde-escuro"
          style={{ left: pos(valor) }}
        />
      </div>
      <p className="text-[12px] font-bold">Resultado: {faixaNaRegua(regua, valor)}</p>
    </div>
  )
}

/** Rosca de massa gorda e massa magra. */
export function Rosca({ gordura }: { gordura: number }) {
  const r = 40
  const volta = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 100 100" className="h-[45mm] w-[45mm] -rotate-90" aria-hidden>
      <circle cx="50" cy="50" r={r} fill="none" stroke="#8fd19e" strokeWidth="18" />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="#1f4a41"
        strokeWidth="18"
        strokeDasharray={`${(gordura / 100) * volta} ${volta}`}
      />
    </svg>
  )
}
