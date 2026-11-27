import { diaMesDeData } from '@/lib/datas'
import type { Avaliacao } from '../api/avaliacao.api'
import { textos } from '../textos'
import { composicaoDe, fmt } from './formato'
import { Bloco } from './PartesLaudo'

const COLUNAS = [
  [textos.laudo.peso, (a: Avaliacao) => `${fmt(a.peso)} kg`],
  [textos.indicadores.gordura, (a: Avaliacao) => `${fmt(a.gordura_pct)}%`],
  [textos.laudo.massaMagra, (a: Avaliacao) => `${fmt(composicaoDe(a).massaMagra)} kg`],
  [textos.perimetros.cintura, (a: Avaliacao) => `${fmt(a.cintura)} cm`],
  [textos.perimetros.quadril, (a: Avaliacao) => `${fmt(a.quadril)} cm`],
  [textos.laudo.nota, (a: Avaliacao) => String(composicaoDe(a).nota)],
] as const

type Props = { avaliacoes: Avaliacao[]; aberta: string; aoAbrir: (id: string) => void }

/** Todas as avaliações lado a lado; clicar numa linha abre o laudo dela. */
export function HistoricoAvaliacoes({ avaliacoes, aberta, aoAbrir }: Props) {
  return (
    <Bloco titulo={textos.laudo.evolucao}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-[13px] text-suave">
            <tr>
              <th className="py-2 pr-3 font-normal">{textos.data}</th>
              {COLUNAS.map(([nome]) => (
                <th key={nome} className="py-2 pr-3 font-normal">
                  {nome}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {avaliacoes.map((a) => (
              <tr
                key={a.id}
                className={`border-t border-linha/60 ${a.id === aberta ? 'bg-[#f1f6f2] font-bold' : ''}`}
              >
                <td className="py-2 pr-3">
                  <button type="button" className="underline" onClick={() => aoAbrir(a.id)}>
                    {diaMesDeData(a.dia)}
                  </button>
                </td>
                {COLUNAS.map(([nome, valor]) => (
                  <td key={nome} className="py-2 pr-3">
                    {valor(a)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Bloco>
  )
}
