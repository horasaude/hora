import type { Composicao } from '@/domain/composicao'
import { PERIMETROS, type Avaliacao } from '../../api/avaliacao.api'
import { textos } from '../../textos'
import { pdf } from '../../textosPdf'
import { composicaoDe, dataBr, fmt } from '../formato'
import { Cabecalho } from './Cabecalho'
import { Cartao, Folha } from './PartesPdf'

type Ponto = { dia: string; valor: number }

/** Linha do tempo de um valor, com o número em cada avaliação. */
function Grafico({
  titulo,
  pontos,
  unidade,
}: {
  titulo: string
  pontos: Ponto[]
  unidade: string
}) {
  const valores = pontos.map((p) => p.valor)
  const [min, max] = [Math.min(...valores), Math.max(...valores)]
  const x = (i: number) => (pontos.length === 1 ? 50 : 8 + (i * 84) / (pontos.length - 1))
  const y = (v: number) => (max === min ? 20 : 30 - ((v - min) / (max - min)) * 20)
  const ultimo = pontos.at(-1)
  return (
    <Cartao>
      <p className="text-[12px]">
        {titulo}: <b>{ultimo ? `${fmt(ultimo.valor)} ${unidade}` : ''}</b>
      </p>
      <svg viewBox="0 0 100 42" className="w-full" aria-hidden>
        <polyline
          points={pontos.map((p, i) => `${x(i)},${y(p.valor)}`).join(' ')}
          fill="none"
          stroke="#8fd19e"
          strokeWidth="0.8"
        />
        {pontos.map((p, i) => (
          <g key={p.dia} fontSize="3.6" textAnchor="middle">
            <circle
              cx={x(i)}
              cy={y(p.valor)}
              r="1.4"
              fill="#8fd19e"
              stroke="#1f4a41"
              strokeWidth="0.3"
            />
            <text x={x(i)} y={y(p.valor) - 3}>
              {fmt(p.valor)}
            </text>
            <text x={x(i)} y="40" fill="#66736d">
              {dataBr(p.dia).slice(0, 5)}
            </text>
          </g>
        ))}
      </svg>
    </Cartao>
  )
}

const LINHAS: [keyof typeof textos.indicadores, string, (c: Composicao) => number, number][] = [
  ['indiceMassaGorda', '< 6,5 kg/m²', (c) => c.indiceMassaGorda.valor, 1],
  ['indiceMassaMagra', '> 13,8 kg/m²', (c) => c.indiceMassaMagra.valor, 1],
  ['cinturaEstatura', '< 0,50', (c) => c.cinturaEstatura.valor, 2],
  ['cinturaQuadril', '< 0,85', (c) => c.cinturaQuadril.valor, 2],
  ['conicidade', '< 1,18', (c) => c.conicidade.valor, 2],
]

/** Folha 3: a evolução de cada número e a tabela dos indicadores nas últimas avaliações. */
export function PaginaHistorico({ nome, lista }: { nome: string; lista: Avaliacao[] }) {
  const ordem = [...lista].reverse().slice(-8)
  const atual = lista[0]
  if (!atual) return null
  const serie = (f: (a: Avaliacao) => number) => ordem.map((a) => ({ dia: a.dia, valor: f(a) }))
  const recentes = lista.slice(0, 4)
  return (
    <Folha>
      <Cabecalho nome={nome} a={atual} />
      <p className="text-[14px] font-bold text-verde-escuro">{pdf.historico}</p>
      <div className="grid grid-cols-2 gap-[3mm]">
        <Grafico titulo={textos.laudo.peso} unidade="kg" pontos={serie((a) => a.peso)} />
        <Grafico titulo={pdf.gordura} unidade="%" pontos={serie((a) => a.gordura_pct)} />
        <Grafico
          titulo={textos.laudo.massaMagra}
          unidade="kg"
          pontos={serie((a) => composicaoDe(a).massaMagra)}
        />
        <Grafico
          titulo={textos.laudo.massaGorda}
          unidade="kg"
          pontos={serie((a) => composicaoDe(a).massaGorda)}
        />
      </div>
      <table className="w-full border-collapse text-[11px]">
        <thead>
          <tr className="border-b border-[#94a3b8] text-left">
            <th className="py-[1.5mm]">{pdf.indicador}</th>
            <th>{pdf.referencia}</th>
            {recentes.map((a) => (
              <th key={a.id}>{dataBr(a.dia)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {LINHAS.map(([chave, ref, valor, casas]) => (
            <tr key={chave} className="border-b border-[#e3e7e5]">
              <td className="py-[1.5mm]">{textos.indicadores[chave]}</td>
              <td>{ref}</td>
              {recentes.map((a) => (
                <td key={a.id}>{fmt(valor(composicaoDe(a)), casas)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="grid grid-cols-3 gap-[3mm]">
        {PERIMETROS.map((p) => (
          <Grafico key={p} titulo={textos.perimetros[p]} unidade="cm" pontos={serie((a) => a[p])} />
        ))}
      </div>
    </Folha>
  )
}
