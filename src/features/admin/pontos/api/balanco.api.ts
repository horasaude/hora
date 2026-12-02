import { supabase } from '@/lib/supabase'

export type HabitoPainel = { id: string; nome: string; ativo: boolean; ordem: number }

export async function listarHabitosPainel(): Promise<HabitoPainel[]> {
  const { data, error } = await supabase
    .from('balanco_habitos')
    .select('id, nome, ativo, ordem')
    .order('ordem')
  if (error) throw error
  return data
}

/** Cria (sem id, no fim da lista) ou renomeia um hábito. */
export async function salvarHabito(h: { id?: string; nome: string; ordem: number }) {
  const nome = h.nome.trim()
  const { error } = h.id
    ? await supabase.from('balanco_habitos').update({ nome }).eq('id', h.id)
    : await supabase.from('balanco_habitos').insert({ nome, ordem: h.ordem })
  if (error) throw error
}

export async function ligarHabito(h: { id: string; ativo: boolean }) {
  const { error } = await supabase.from('balanco_habitos').update({ ativo: h.ativo }).eq('id', h.id)
  if (error) throw error
}
