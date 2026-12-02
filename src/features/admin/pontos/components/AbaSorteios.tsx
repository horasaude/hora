import { useState } from 'react'
import { BotaoBrilho, EtiquetaBrilho } from '@/components/ui'
import { formatarDataHora } from '@/lib/datas'
import { Estado } from '../../components/Estado'
import { celula, Tabela } from '../../components/Tabela'
import type { SorteioPainel } from '../api/sorteios.api'
import { useSorteiosPainel } from '../hooks/usePontos'
import { tso } from '../textosSorteios'
import { SorteioJanela } from './SorteioJanela'

function Ganhadora({ s }: { s: SorteioPainel }) {
  if (!s.sorteado_em) return <EtiquetaBrilho tom="dourado">{tso.aguardando}</EtiquetaBrilho>
  return s.ganhadora ? (
    <span className="font-bold">{s.ganhadora.nome}</span>
  ) : (
    <span>{tso.ninguem}</span>
  )
}

/** Sorteios com prêmio surpresa: lista e a janela de criar ou editar (só antes de sortear). */
export function AbaSorteios() {
  const lista = useSorteiosPainel()
  const [aberto, setAberto] = useState<SorteioPainel | 'novo' | null>(null)
  if (lista.isPending) return <Estado tipo="carregando" />
  if (lista.isError) return <Estado tipo="erro" tentar={() => lista.refetch()} />
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-suave">{tso.ajuda}</p>
        <BotaoBrilho tom="dourado" onClick={() => setAberto('novo')}>
          {tso.novo}
        </BotaoBrilho>
      </div>
      {lista.data.length === 0 ? (
        <Estado tipo="vazio" texto={tso.vazio} />
      ) : (
        <Tabela colunas={tso.colunas}>
          {lista.data.map((s) => (
            <tr
              key={s.id}
              onClick={() => !s.sorteado_em && setAberto(s)}
              className={`border-t border-linha ${s.sorteado_em ? '' : 'cursor-pointer hover:bg-trilho'}`}
            >
              <td className={`${celula} font-bold text-tinta`}>{s.titulo}</td>
              <td className={celula}>{formatarDataHora(new Date(s.sorteia_em))}</td>
              <td className={celula}>{s.premio}</td>
              <td className={celula}>
                <Ganhadora s={s} />
              </td>
            </tr>
          ))}
        </Tabela>
      )}
      {aberto && (
        <SorteioJanela
          sorteio={aberto === 'novo' ? null : aberto}
          aoFechar={() => setAberto(null)}
        />
      )}
    </div>
  )
}
