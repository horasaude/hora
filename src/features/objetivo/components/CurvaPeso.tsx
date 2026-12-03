import { useState } from 'react'
import { BotaoBrilho, Cartao } from '@/components/ui'
import { useAvaliacoes } from '@/features/avaliacao-corporal'
import { GraficoLinha, JanelaMedida, useMedidas } from '@/features/evolucao'
import { diaEmBrasilia } from '@/lib/datas'
import { useMeuPlano } from '../hooks/useMeuPlano'
import { textos } from '../textos'

const t = textos.curva

/** Pesos das medidas e das avaliações, um por dia (a medida vale mais), do mais antigo ao mais novo. */
function usePesos() {
  const medidas = useMedidas().data ?? []
  const avaliacoes = useAvaliacoes().data ?? []
  const porDia = new Map<string, number>()
  for (const a of avaliacoes) porDia.set(a.dia, Number(a.peso))
  for (const m of medidas) if (m.peso !== null) porDia.set(m.dia, Number(m.peso))
  return [...porDia.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([dia, valor]) => ({ dia, valor }))
}

/** Início, só no emagrecimento: curva do peso e o convite para se pesar em casa. */
export function CurvaPeso() {
  const plano = useMeuPlano()
  const pesos = usePesos()
  const [aberta, setAberta] = useState(false)
  const [hoje] = useState(() => diaEmBrasilia(new Date()))
  const objetivo = plano.data?.plano.objetivo
  if (objetivo !== 'caneta' && objetivo !== 'sem_caneta') return null
  return (
    <Cartao className="flex flex-col gap-3">
      <h2 className="text-[15px] font-bold text-verde-escuro">{t.titulo}</h2>
      {pesos.length >= 2 ? (
        <GraficoLinha serie={pesos} unidade="kg" rotulo={t.titulo} />
      ) : (
        <p className="text-sm text-tinta">{t.vazio}</p>
      )}
      <p className="text-[13px] text-suave">{t.balanca}</p>
      <BotaoBrilho tom="verde" onClick={() => setAberta(true)} className="self-start">
        {t.pesei}
      </BotaoBrilho>
      {aberta && <JanelaMedida hoje={hoje} aoFechar={() => setAberta(false)} />}
    </Cartao>
  )
}
