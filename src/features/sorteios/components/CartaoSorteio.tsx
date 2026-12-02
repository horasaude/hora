import { useState } from 'react'
import { Cartao, EtiquetaBrilho } from '@/components/ui'
import { formatarDataHora } from '@/lib/datas'
import type { MeuSorteio } from '../api/sorteios.api'
import { useMeusSorteios } from '../hooks/useSorteios'
import { textos as t } from '../textos'

function Premio({ s }: { s: MeuSorteio }) {
  const [aberto, setAberto] = useState(false)
  if (!aberto)
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="brilho brilho-dourado rounded-2xl px-4 py-3 text-left"
      >
        <span className="block text-[16px] font-bold">{t.ganhou}</span>
        <span className="text-[14px]">{t.tocar}</span>
      </button>
    )
  return (
    <div className="rounded-2xl border-2 border-dashed border-dourado p-4 text-center">
      <p className="text-[11px] font-bold tracking-widest text-suave">{t.premio}</p>
      <p className="mt-1 text-[20px] font-bold text-verde-escuro">{s.premio}</p>
      {s.detalhe && (
        <p className="mt-2 text-[14px] text-tinta">
          <span className="font-bold">{t.voucher} · </span>
          {s.detalhe}
        </p>
      )}
    </div>
  )
}

function Situacao({ s }: { s: MeuSorteio }) {
  if (s.ganhei) return <Premio s={s} />
  if (s.sorteado)
    return <p className="text-[15px] text-tinta">{s.ganhadora ? t.saiu(s.ganhadora) : t.ninguem}</p>
  return (
    <>
      <p className="text-[15px] text-tinta">{t.comeca(formatarDataHora(new Date(s.sorteiaEm)))}</p>
      <p className="text-[14px] text-suave">{s.participo ? t.participando : t.fora}</p>
      <p className="text-[13px] text-suave">{t.segredo}</p>
    </>
  )
}

/** Início: o sorteio mais próximo (ou o que acabou de sair), com o prêmio revelado só para a ganhadora. */
export function CartaoSorteio() {
  const q = useMeusSorteios()
  const lista = q.data ?? []
  const s =
    lista.find((x) => x.ganhei && x.sorteado) ?? lista.find((x) => !x.sorteado) ?? lista.at(-1)
  if (!s) return null
  return (
    <Cartao className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[17px] font-bold text-verde-escuro">{s.titulo}</h2>
        <EtiquetaBrilho tom="dourado">{t.surpresa}</EtiquetaBrilho>
      </div>
      <Situacao s={s} />
    </Cartao>
  )
}
