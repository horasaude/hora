import { useState } from 'react'
import { AvisoErro, BotaoBrilho, PontosGanhos } from '@/components/ui'
import { useCompartilharTreino } from '../hooks/useCompartilhar'
import { textos } from '../textos'

const t = textos.instagram

/** Botão do treino feito: arte do ORA no story do Instagram (ponto extra 1 vez por dia; no computador, baixa a arte). */
export function CompartilharTreino() {
  const { jaFeito, compartilhar } = useCompartilharTreino()
  const [ganho, setGanho] = useState({ pontos: 0, chave: 0 })
  const tocar = () =>
    compartilhar.mutate(undefined, {
      onSuccess: (r) => setGanho({ pontos: r.pontos, chave: Date.now() }),
    })
  return (
    <span className="relative mt-2 inline-flex flex-col items-start gap-1">
      <BotaoBrilho tom="dourado" onClick={tocar} disabled={compartilhar.isPending}>
        {compartilhar.isPending ? t.gerando : t.botao}
      </BotaoBrilho>
      {jaFeito && <span className="text-[12px] text-suave">{t.feito}</span>}
      <PontosGanhos pontos={ganho.pontos} chave={ganho.chave} />
      <AvisoErro texto={compartilhar.isError ? t.erro : null} />
    </span>
  )
}
