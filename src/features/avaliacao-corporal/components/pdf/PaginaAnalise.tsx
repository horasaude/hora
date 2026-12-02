import { LogoOra } from '@/components/ui'
import { analisar, ESCALAS } from '@/domain/analiseCorporal'
import type { Composicao } from '@/domain/composicao'
import type { Avaliacao } from '../../api/avaliacao.api'
import { analise as t } from '../../textosAnalise'
import { dataBr, fmt } from '../formato'
import { Barra, FaixasTopo } from './analise/Barra'
import { Bonequinho } from './analise/Bonequinho'
import { ColunaDireita, TabelaComposicao } from './analise/Colunas'
import { Historico } from './analise/Historico'

const TOPO: [string, string, string] = [t.abaixo, t.normal, t.acima]

function Topo({ nome, a }: { nome: string; a: Avaliacao }) {
  const cols: [string, string][] = [
    [t.cab.nome, nome],
    [t.cab.altura, `${fmt(a.altura_cm, 0)}cm`],
    [t.cab.idade, `${a.idade} anos`],
    [t.cab.sexo, t.cab.feminino],
    [t.cab.data, dataBr(a.dia)],
  ]
  return (
    <header>
      <LogoOra largura={120} />
      <div className="mt-[10px] flex gap-[18px] border-t-2 border-tinta pt-[4px]">
        {cols.map(([r, v], i) => (
          <div key={r} className={i === 0 ? 'flex-1' : ''}>
            <p className="text-[12px]">{r}</p>
            <p className="text-[10px]">{v}</p>
          </div>
        ))}
      </div>
    </header>
  )
}

function Analises({ x, a }: { x: ReturnType<typeof analisar>; a: Avaliacao }) {
  const imc = a.peso / (a.altura_cm / 100) ** 2
  return (
    <>
      <div>
        <p className="mb-[4px] text-[13px] text-tinta">{t.musculoGordura}</p>
        <FaixasTopo escala={ESCALAS.peso} t={TOPO} />
        <Barra
          rotulo={t.barras.peso}
          unidade="kg"
          valor={a.peso}
          posicao={x.barras.peso}
          escala={ESCALAS.peso}
        />
        <Barra
          rotulo={t.barras.musculo}
          unidade="kg"
          valor={x.musculo}
          posicao={x.barras.musculo}
          escala={ESCALAS.musculo}
        />
        <Barra
          rotulo={t.barras.gordura}
          unidade="kg"
          valor={x.gordura.valor}
          posicao={x.barras.gordura}
          escala={ESCALAS.gordura}
        />
      </div>
      <div>
        <p className="mb-[4px] text-[13px] text-tinta">{t.obesidade}</p>
        <FaixasTopo escala={ESCALAS.imc} t={TOPO} />
        <Barra
          rotulo={t.barras.imc}
          sub={t.barras.imcSub}
          unidade="kg/m²"
          valor={imc}
          posicao={imc}
          escala={ESCALAS.imc}
        />
        <Barra
          rotulo={t.barras.pgc}
          sub={t.barras.pgcSub}
          unidade="%"
          valor={a.gordura_pct}
          posicao={a.gordura_pct}
          escala={ESCALAS.pgc}
        />
      </div>
    </>
  )
}

type Props = { nome: string; a: Avaliacao; c: Composicao; lista: Avaliacao[] }

/** Folha 1 no formato dos laudos de bioimpedância: composição, barras, regiões, histórico e a coluna da direita. */
export function PaginaAnalise({ nome, a, c, lista }: Props) {
  const x = analisar(a.peso, a.altura_cm, a.gordura_pct)
  return (
    <section className="laudo-folha flex flex-col gap-[12px] bg-white px-[34px] py-[30px] text-tinta">
      <Topo nome={nome} a={a} />
      <div className="flex gap-[22px]">
        <div className="flex min-w-0 flex-[1.85] flex-col gap-[14px]">
          <TabelaComposicao a={x} />
          <Analises x={x} a={a} />
          <div className="flex gap-[12px]">
            <Bonequinho titulo={t.magraSegmentar} r={x.magraRegiao} />
            <Bonequinho titulo={t.gordaSegmentar} r={x.gordaRegiao} />
          </div>
          <p className="-mt-[8px] text-[8px] text-suave">{t.estimado}</p>
          <Historico lista={lista.filter((l) => l.dia <= a.dia)} />
        </div>
        <div className="min-w-0 flex-1">
          <ColunaDireita a={x} c={c} />
        </div>
      </div>
    </section>
  )
}
