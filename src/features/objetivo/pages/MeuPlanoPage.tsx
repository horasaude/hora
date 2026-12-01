import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Carregando, ErroCarregar, Voltar } from '@/components/ui'
import { mesAtual, previsaoDoPlano } from '@/domain/fasesDoPlano'
import { tempoDoPlano } from '@/domain/meuPlano'
import { FasesPlano } from '../components/FasesPlano'
import { PrevisaoPlano } from '../components/PrevisaoPlano'
import { RotinaPlano } from '../components/RotinaPlano'
import { useMeuPlano } from '../hooks/useMeuPlano'
import { textos } from '../textos'

const t = textos.pagina

/** Meu plano completo: em quanto tempo ela chega, as fases mês a mês e o que segue nesse tempo. */
export function MeuPlanoPage() {
  const consulta = useMeuPlano()
  const [agora] = useState(() => new Date())
  if (consulta.isPending) return <Carregando texto={t.titulo} blocos={3} />
  if (consulta.isError)
    return (
      <ErroCarregar
        texto={textos.erro}
        tentar={textos.tentar}
        aoTentar={() => consulta.refetch()}
      />
    )
  if (!consulta.data?.plano.objetivo) return <Navigate to="/app" replace />
  const { plano, tema, detalhe } = consulta.data
  const objetivo = plano.objetivo
  if (!objetivo) return null
  const desde = detalhe.objetivoEm ?? plano.inicio ?? agora
  const mesesManter = tempoDoPlano(plano, agora)?.meses ?? 6
  const meses =
    previsaoDoPlano(objetivo, plano.pesoInicial, plano.pesoMeta, desde, mesesManter)?.meses ??
    mesesManter
  return (
    <section className="flex flex-col gap-5 lg:mx-auto lg:max-w-3xl lg:gap-6">
      <Voltar rotulo={t.voltar} para="/app" historico>
        {t.titulo}
      </Voltar>
      <PrevisaoPlano plano={plano} desde={desde} mesesManter={mesesManter} />
      <FasesPlano etapas={detalhe.etapas} meses={meses} mes={mesAtual(desde, agora, meses)} />
      <RotinaPlano detalhe={detalhe} temaId={tema?.id ?? null} />
    </section>
  )
}
