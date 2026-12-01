import type { ObjetivoQuiz } from '@/domain/quiz'
import { supabase } from '@/lib/supabase'
import { esquemaMeuPlano, type PlanoDaAluna } from '../schemas/meuPlano.schema'

/** Objetivo, tema, pesos e datas do plano da aluna logada (o banco calcula o peso atual). */
export async function buscarMeuPlano(): Promise<PlanoDaAluna> {
  const { data, error } = await supabase.rpc('meu_plano')
  if (error) throw error
  return esquemaMeuPlano.parse(data)
}

/** Grava o objetivo; para manter, o banco usa o próprio peso como meta. */
export async function definirObjetivo(
  objetivo: ObjetivoQuiz,
  peso: number | null,
  meta: number | null,
) {
  const { error } = await supabase.rpc('definir_objetivo', {
    p_objetivo: objetivo,
    p_peso: peso,
    p_meta: meta,
  })
  if (error) throw error
}
