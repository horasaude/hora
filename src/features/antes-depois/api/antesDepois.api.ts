import { subirFoto } from '@/lib/fotos'
import { supabase } from '@/lib/supabase'

export type Oferta = { disponivel: boolean; status: string | null }
export type FotosAntesDepois = Record<
  'antes_frente' | 'antes_lado' | 'depois_frente' | 'depois_lado',
  File
>

/** Se ela está na última semana e pode enviar, e como está o último envio. */
export async function buscarOferta(): Promise<Oferta> {
  const { data, error } = await supabase.rpc('minha_oferta_antes_depois')
  if (error) throw error
  return data?.[0] ?? { disponivel: false, status: null }
}

/** Sobe as 4 fotos no espaço privado dela e registra o envio (o banco confere a semana e a autorização). */
export async function enviarAntesDepois(f: FotosAntesDepois, autoriza: boolean): Promise<void> {
  const [af, al, df, dl] = await Promise.all([
    subirFoto('evolucao', 'antes-frente', f.antes_frente),
    subirFoto('evolucao', 'antes-lado', f.antes_lado),
    subirFoto('evolucao', 'depois-frente', f.depois_frente),
    subirFoto('evolucao', 'depois-lado', f.depois_lado),
  ])
  const { error } = await supabase.rpc('enviar_antes_depois', {
    p_antes_frente: af,
    p_antes_lado: al,
    p_depois_frente: df,
    p_depois_lado: dl,
    p_autoriza: autoriza,
  })
  if (error) throw error
}
