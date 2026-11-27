import type { Composicao } from '@/domain/composicao'
import { PERIMETROS, type Avaliacao } from '../api/avaliacao.api'
import { textos } from '../textos'
import { composicaoDe, fmt } from './formato'
import { Bloco, Diferenca, Linha, LinhaIndicador, Nota } from './PartesLaudo'

const t = textos.laudo
const ti = textos.indicadores

function Composicao({
  a,
  c,
  antes,
  ca,
}: {
  a: Avaliacao
  c: Composicao
  antes?: Avaliacao
  ca?: Composicao
}) {
  return (
    <Bloco titulo={t.composicao}>
      <Linha
        rotulo={t.peso}
        valor={`${fmt(a.peso)} kg`}
        extra={<Diferenca agora={a.peso} antes={antes?.peso} />}
      />
      <Linha
        rotulo={t.massaGorda}
        valor={`${fmt(c.massaGorda)} kg`}
        extra={<Diferenca agora={c.massaGorda} antes={ca?.massaGorda} />}
      />
      <Linha
        rotulo={t.massaMagra}
        valor={`${fmt(c.massaMagra)} kg`}
        extra={<Diferenca agora={c.massaMagra} antes={ca?.massaMagra} />}
      />
      <Linha rotulo={t.agua} valor={`${fmt(c.aguaLitros)} L (${fmt(c.aguaPct)}%)`} />
      <Linha rotulo={t.gasto} valor={`${c.gastoRepouso.toLocaleString('pt-BR')} kcal`} />
    </Bloco>
  )
}

function Indicadores({ c }: { c: Composicao }) {
  return (
    <Bloco titulo={t.indicadores}>
      <LinhaIndicador rotulo={ti.gordura} indicador={c.gordura} unidade="%" />
      <LinhaIndicador rotulo={ti.imc} indicador={c.imc} />
      <LinhaIndicador rotulo={ti.indiceMassaGorda} indicador={c.indiceMassaGorda} />
      <LinhaIndicador rotulo={ti.indiceMassaMagra} indicador={c.indiceMassaMagra} />
      <LinhaIndicador rotulo={ti.cinturaEstatura} indicador={c.cinturaEstatura} casas={2} />
      <LinhaIndicador rotulo={ti.cinturaQuadril} indicador={c.cinturaQuadril} casas={2} />
      <LinhaIndicador rotulo={ti.conicidade} indicador={c.conicidade} casas={2} />
    </Bloco>
  )
}

function Fotos({ a }: { a: Avaliacao }) {
  const fotos = [
    [a.frente, textos.fotos.frente],
    [a.lado, textos.fotos.lado],
  ] as const
  return (
    <div className="grid grid-cols-2 gap-3">
      {fotos.map(([src, alt]) =>
        src ? (
          <img
            key={alt}
            src={src}
            alt={alt}
            className="aspect-[3/5] w-full rounded-2xl object-cover"
          />
        ) : null,
      )}
    </div>
  )
}

/** Laudo da avaliação: composição, nota, indicadores com faixa, medidas e as fotos. */
export function Laudo({ atual, anterior }: { atual: Avaliacao; anterior?: Avaliacao }) {
  const c = composicaoDe(atual)
  const ca = anterior ? composicaoDe(anterior) : undefined
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-6">
      <div className="flex flex-col gap-5 lg:gap-6">
        <Composicao a={atual} c={c} antes={anterior} ca={ca} />
        <Bloco titulo={t.nota}>
          <Nota valor={c.nota} antes={ca?.nota} />
        </Bloco>
        <Bloco titulo={t.perimetros}>
          {PERIMETROS.map((p) => (
            <Linha
              key={p}
              rotulo={textos.perimetros[p]}
              valor={`${fmt(atual[p])} cm`}
              extra={<Diferenca agora={atual[p]} antes={anterior?.[p]} />}
            />
          ))}
        </Bloco>
      </div>
      <div className="flex flex-col gap-5 lg:gap-6">
        <Indicadores c={c} />
        <Fotos a={atual} />
        <p className="text-[13px] text-suave">
          {atual.ajustada ? t.ajustada : t.confianca[atual.confianca]}. {textos.estimativa}
        </p>
      </div>
    </div>
  )
}
