import { supabase } from '@/lib/supabase'

/** Link do grupo do WhatsApp da comunidade (linha única). */
export async function buscarLinkGrupo(): Promise<string | null> {
  const { data, error } = await supabase.from('grupo_whatsapp').select('link').maybeSingle()
  if (error) throw error
  return data?.link ?? null
}

/** Grava ou tira o link (null tira o cartão da área da aluna). */
export async function salvarLinkGrupo(link: string | null): Promise<void> {
  const { error } = await supabase
    .from('grupo_whatsapp')
    .update({ link, updated_at: new Date().toISOString() })
    .eq('id', true)
  if (error) throw error
}
