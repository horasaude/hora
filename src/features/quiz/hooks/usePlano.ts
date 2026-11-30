import { useState } from 'react'
import { fimDoPlano, imc, mesesDoPlano, sentidoDoObjetivo, type MesesPlano } from '@/domain/quiz'
import { aulasRecomendadas, travaDe } from '@/domain/quizResultado'
import { objetivoDe, type Respostas } from '../tipos'

const ROTULO_OBJETIVO = {
  sem_caneta: 'Emagrecer sem caneta',
  caneta: 'Emagrecer com caneta',
  massa: 'Ganhar massa magra',
  manter: 'Manter o peso',
} as const

/** O plano que sai das respostas: objetivo, meses, meta, data de fim, trava e aulas. */
export function usePlano(r: Respostas) {
  const [hoje] = useState(() => new Date())
  const objetivo = objetivoDe(r)
  const peso = Number(r.peso) || 0
  const altura = Number(r.altura) || 0
  const sentido = sentidoDoObjetivo(objetivo)
  const meta = sentido === 'manter' ? peso : Number(r.meta) || peso
  const escolhidos = Number(r.meses_manter) as MesesPlano | 0
  const meses = mesesDoPlano(objetivo, peso, meta, escolhidos || undefined)
  return {
    objetivo,
    rotulo: ROTULO_OBJETIVO[objetivo],
    sentido,
    peso,
    meta,
    diferenca: Math.round(Math.abs(meta - peso) * 10) / 10,
    meses,
    fim: fimDoPlano(hoje, meses),
    imc: altura ? imc(peso, altura) : null,
    trava: travaDe(r),
    aulas: aulasRecomendadas(r),
    nome: String(r.nome ?? '').split(' ')[0],
  }
}

export type Plano = ReturnType<typeof usePlano>
