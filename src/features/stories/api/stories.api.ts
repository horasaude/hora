import type { StoryBase } from '@/domain/stories'
import { linksDasFotos, subirFoto } from '@/lib/fotos'
import { supabase } from '@/lib/supabase'

export type Story = StoryBase & {
  foto: string | null
  legenda: string | null
  curtidas: number
  curti: boolean
  comentarios: number
}

export type Comentario = {
  id: string
  autor: string
  texto: string
  criadoEm: string
  meu: boolean
}

/** Stories das últimas 24 h, com link assinado da foto (1 h). */
export async function buscarStories(): Promise<Story[]> {
  const { data, error } = await supabase.rpc('stories_no_ar')
  if (error) throw error
  const linhas = data ?? []
  const links = await linksDasFotos(
    'stories',
    linhas.map((l) => l.foto_path),
  )
  return linhas.map((l) => ({
    id: l.id,
    perfilId: l.perfil_id,
    autor: l.autor,
    minha: l.minha,
    visto: l.visto,
    criadoEm: l.created_at,
    foto: links.get(l.foto_path) ?? null,
    legenda: l.legenda,
    curtidas: l.curtidas,
    curti: l.curti,
    comentarios: l.comentarios,
  }))
}

/** Sobe a foto comprimida e publica; devolve os pontos ganhos (0 depois do limite do dia). */
export async function publicarStory(arquivo: File, legenda: string): Promise<number> {
  const foto = await subirFoto('stories', 'story', arquivo)
  const { data, error } = await supabase.rpc('publicar_story', { p_foto: foto, p_legenda: legenda })
  if (error) throw error
  const pontos = (data as { pontos?: unknown } | null)?.pontos
  return typeof pontos === 'number' ? pontos : 0
}

export async function marcarVisto(id: string) {
  const { error } = await supabase.rpc('marcar_story_visto', { p_story: id })
  if (error) throw error
}

/** Liga ou desliga a curtida; devolve se ficou curtido. */
export async function curtirStory(id: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('curtir_story', { p_story: id })
  if (error) throw error
  return data === true
}

export async function comentarStory(id: string, texto: string) {
  const { error } = await supabase.rpc('comentar_story', { p_story: id, p_texto: texto })
  if (error) throw error
}

export async function buscarComentarios(id: string): Promise<Comentario[]> {
  const { data, error } = await supabase.rpc('comentarios_story', { p_story: id })
  if (error) throw error
  return (data ?? []).map((c) => ({
    id: c.id,
    autor: c.autor,
    texto: c.texto,
    criadoEm: c.created_at,
    meu: c.meu,
  }))
}

export async function apagarStory(id: string) {
  const { error } = await supabase.rpc('apagar_story', { p_story: id })
  if (error) throw error
}

/** Denuncia o story para a equipe; ele some para quem denunciou. */
export async function denunciarStory(id: string) {
  const { error } = await supabase.rpc('denunciar_story', { p_story: id })
  if (error) throw error
}

export type PerfilTurma = { nome: string; foto: string | null; bio: string | null }

/** Nome, foto e bio de uma colega (para quem tem acesso). */
export async function buscarPerfilTurma(perfil: string): Promise<PerfilTurma | null> {
  const { data, error } = await supabase.rpc('perfil_da_turma', { p_perfil: perfil })
  if (error) throw error
  const p = data?.[0]
  if (!p) return null
  const foto = p.avatar_path
    ? ((await linksDasFotos('avatares', [p.avatar_path])).get(p.avatar_path) ?? null)
    : null
  return { nome: p.nome, foto, bio: p.bio }
}
