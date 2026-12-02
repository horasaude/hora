import { supabase } from '@/lib/supabase'

export type SorteioPainel = {
  id: string
  titulo: string
  premio: string
  detalhe: string | null
  sorteia_em: string
  conta_desde: string | null
  pontos_minimos: number
  sorteado_em: string | null
  ganhadora: { nome: string } | null
}

export type SorteioForm = Omit<SorteioPainel, 'id' | 'sorteado_em' | 'ganhadora'> & { id?: string }

/** Sorteios (os que venceram são sorteados antes de listar). */
export async function listarSorteios(): Promise<SorteioPainel[]> {
  await supabase.rpc('sortear_vencidos')
  const { data, error } = await supabase
    .from('sorteios')
    .select(
      'id, titulo, premio, detalhe, sorteia_em, conta_desde, pontos_minimos, sorteado_em, ganhadora:perfis!ganhadora_id(nome)',
    )
    .order('sorteia_em', { ascending: false })
  if (error) throw error
  return data as unknown as SorteioPainel[]
}

export async function salvarSorteio({ id, ...d }: SorteioForm) {
  const { error } = id
    ? await supabase.from('sorteios').update(d).eq('id', id)
    : await supabase.from('sorteios').insert(d)
  if (error) throw error
}
