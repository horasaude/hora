import { supabase } from '@/lib/supabase'

export type HabitoBalanco = { id: string; nome: string }
export type Balanco = { sono: number | null; fome: number | null; habitos: string[] }

export async function listarHabitosBalanco(): Promise<HabitoBalanco[]> {
  const { data, error } = await supabase
    .from('balanco_habitos')
    .select('id, nome')
    .eq('ativo', true)
    .order('ordem')
  if (error) throw error
  return data
}

/** Balanço de hoje dela (null se ainda não fez). */
export async function meuBalanco(dia: string): Promise<Balanco | null> {
  const { data, error } = await supabase
    .from('balancos')
    .select('sono_horas, fome, habitos')
    .eq('dia', dia)
    .maybeSingle()
  if (error) throw error
  return data && { sono: data.sono_horas, fome: data.fome, habitos: data.habitos }
}

/** Salva o balanço (o banco só aceita depois das 18h); devolve os pontos ganhos agora. */
export async function salvarBalanco(b: Balanco): Promise<number> {
  const { data, error } = await supabase.rpc('salvar_balanco', {
    p_sono: b.sono,
    p_fome: b.fome,
    p_habitos: b.habitos,
  })
  if (error) throw error
  return data ?? 0
}
