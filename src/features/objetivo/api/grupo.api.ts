import { supabase } from '@/lib/supabase'

/** Link do grupo do WhatsApp (só aluna com acesso e equipe leem); null quando não tem. */
export async function buscarGrupo(): Promise<string | null> {
  const { data, error } = await supabase.from('grupo_whatsapp').select('link').maybeSingle()
  if (error) throw error
  return data?.link ?? null
}
