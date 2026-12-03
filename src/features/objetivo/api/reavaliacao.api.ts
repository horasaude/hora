import { supabase } from '@/lib/supabase'

export type Reavaliacao = { ultima: string; intervalo: number; proxima: string }

/** Quando ela deve refazer a avaliação corporal (15 dias no emagrecimento, 25 nos outros; regra no banco). */
export async function buscarReavaliacao(): Promise<Reavaliacao | null> {
  const { data, error } = await supabase.rpc('minha_reavaliacao')
  if (error) throw error
  return data?.[0] ?? null
}
