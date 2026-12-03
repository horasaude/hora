import { supabase } from '@/lib/supabase'

export type EventoMeta = { evento: string | null; data: string | null }

/** Evento que ela marcou como alvo (vem do quiz ou ela mesma marca no Meu plano). */
export async function buscarEvento(): Promise<EventoMeta> {
  const { data: u } = await supabase.auth.getUser()
  if (!u.user) return { evento: null, data: null }
  const { data, error } = await supabase
    .from('perfis')
    .select('meta_evento, meta_evento_data')
    .eq('id', u.user.id)
    .single()
  if (error) throw error
  return { evento: data.meta_evento, data: data.meta_evento_data }
}

/** Grava o evento e a data (o banco confere a lista e o prazo); evento nulo apaga. */
export async function definirEvento(e: EventoMeta): Promise<void> {
  const { error } = await supabase.rpc('definir_evento', {
    p_evento: e.evento,
    p_data: e.evento ? e.data : null,
  })
  if (error) throw error
}
