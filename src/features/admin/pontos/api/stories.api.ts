import { linksDasFotos } from '@/lib/fotos'
import { supabase } from '@/lib/supabase'

export type StoryPainel = {
  id: string
  autor: string
  foto: string | null
  legenda: string | null
  criadoEm: string
  curtidas: number
  comentarios: number
  denuncias: number
}

export type ComentarioPainel = { id: string; autor: string; texto: string; criadoEm: string }

/** Stories no ar (24 h) com link assinado da foto. A equipe vê todos. */
export async function listarStoriesPainel(): Promise<StoryPainel[]> {
  const [{ data, error }, den] = await Promise.all([
    supabase.rpc('stories_no_ar'),
    supabase.rpc('denuncias_stories'),
  ])
  if (error) throw error
  if (den.error) throw den.error
  const porStory = new Map((den.data ?? []).map((d) => [d.story_id, d.denuncias]))
  const linhas = [...(data ?? [])].reverse()
  const links = await linksDasFotos(
    'stories',
    linhas.map((l) => l.foto_path),
  )
  return linhas.map((l) => ({
    id: l.id,
    autor: l.autor,
    foto: links.get(l.foto_path) ?? null,
    legenda: l.legenda,
    criadoEm: l.created_at,
    curtidas: l.curtidas,
    comentarios: l.comentarios,
    denuncias: porStory.get(l.id) ?? 0,
  }))
}

export async function listarComentariosPainel(id: string): Promise<ComentarioPainel[]> {
  const { data, error } = await supabase.rpc('comentarios_story', { p_story: id })
  if (error) throw error
  return (data ?? []).map((c) => ({
    id: c.id,
    autor: c.autor,
    texto: c.texto,
    criadoEm: c.created_at,
  }))
}

/** Oculta o story e estorna os pontos dele (no banco). */
export async function ocultarStory({ id, motivo }: { id: string; motivo: string }) {
  const { error } = await supabase.rpc('ocultar_story', { p_story: id, p_motivo: motivo })
  if (error) throw error
}

export async function ocultarComentario(id: string) {
  const { error } = await supabase.rpc('ocultar_comentario_story', { p_comentario: id })
  if (error) throw error
}
