import { linksDasFotos } from '@/lib/fotos'
import { supabase } from '@/lib/supabase'

export type TreinoDeHoje = { foto: Blob; atividades: string | null }

/** Foto do treino de hoje (válido), baixada pelo link assinado, e as atividades marcadas, para entrar na arte. */
export async function fotoDoTreinoDeHoje(hoje: string): Promise<TreinoDeHoje | null> {
  const { data, error } = await supabase
    .from('checkins')
    .select('foto_path, tipo_treino')
    .eq('tipo', 'treino')
    .eq('dia', hoje)
    .is('invalidado_em', null)
    .not('foto_path', 'is', null)
    .limit(1)
  if (error) throw error
  const caminho = data?.[0]?.foto_path
  if (!caminho) return null
  const link = (await linksDasFotos('checkins', [caminho])).get(caminho)
  if (!link) return null
  const r = await fetch(link)
  return r.ok ? { foto: await r.blob(), atividades: data[0]?.tipo_treino ?? null } : null
}

/** Ela já ganhou o ponto do story no Instagram hoje? */
export async function jaCompartilheiHoje(hoje: string): Promise<boolean> {
  const { count, error } = await supabase
    .from('lancamentos_pontos')
    .select('id', { count: 'exact', head: true })
    .eq('acao', 'story_instagram')
    .eq('dia', hoje)
    .gt('pontos', 0)
  if (error) throw error
  return (count ?? 0) > 0
}

/** Registra o compartilhamento; devolve os pontos (0 se já ganhou hoje). Regra no banco. */
export async function compartilheiNoInstagram(): Promise<number> {
  const { data, error } = await supabase.rpc('compartilhei_no_instagram')
  if (error) throw error
  return typeof data === 'number' ? data : 0
}
