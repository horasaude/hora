import { supabase } from '@/lib/supabase'

/** Suplementos que ela marcou no dia (lista vazia se ainda não marcou). */
export async function minhaSuplementacao(dia: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('suplementacoes')
    .select('itens')
    .eq('dia', dia)
    .maybeSingle()
  if (error) throw error
  return data?.itens ?? []
}

/** Salva os suplementos de hoje; devolve os pontos ganhos agora (uma vez por dia, regra no banco). */
export async function salvarSuplementacao(itens: string[]): Promise<number> {
  const { data, error } = await supabase.rpc('salvar_suplementacao', { p_itens: itens })
  if (error) throw error
  return data ?? 0
}
