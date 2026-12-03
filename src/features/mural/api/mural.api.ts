import { linksDasFotos, subirFoto } from '@/lib/fotos'
import { supabase } from '@/lib/supabase'

export type Conquista = {
  id: string
  autor: string
  tipo: string
  texto: string
  foto: string | null
  criadoEm: string
  curtidas: number
  curti: boolean
  comentarios: number
  minha: boolean
}

export type ComentarioConquista = { id: string; autor: string; texto: string; meu: boolean }

/** 20 conquistas por vez, das mais novas; `antes` pega a página seguinte. */
export async function buscarMural(antes: string | null, minhas: boolean): Promise<Conquista[]> {
  const { data, error } = await supabase.rpc('mural', { p_antes: antes, p_minhas: minhas })
  if (error) throw error
  const linhas = data ?? []
  const links = await linksDasFotos(
    'mural',
    linhas.map((l) => l.foto_path),
  )
  return linhas.map((l) => ({
    id: l.id,
    autor: l.autor,
    tipo: l.tipo,
    texto: l.texto,
    foto: l.foto_path ? (links.get(l.foto_path) ?? null) : null,
    criadoEm: l.created_at,
    curtidas: l.curtidas,
    curti: l.curti,
    comentarios: l.comentarios,
    minha: l.minha,
  }))
}

/** Foto opcional (sobe comprimida na pasta dela); o banco limita 3 por dia. */
export async function publicarConquista(tipo: string, texto: string, arquivo: File | null) {
  const foto = arquivo ? await subirFoto('mural', 'conquista', arquivo) : null
  const { error } = await supabase.rpc('publicar_conquista', {
    p_tipo: tipo,
    p_texto: texto,
    p_foto: foto,
  })
  if (error) throw error
}

export async function curtirConquista(id: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('curtir_conquista', { p_id: id })
  if (error) throw error
  return data === true
}

export async function comentarConquista(id: string, texto: string) {
  const { error } = await supabase.rpc('comentar_conquista', { p_id: id, p_texto: texto })
  if (error) throw error
}

export async function buscarComentarios(id: string): Promise<ComentarioConquista[]> {
  const { data, error } = await supabase.rpc('comentarios_conquista', { p_id: id })
  if (error) throw error
  return (data ?? []).map((c) => ({ id: c.id, autor: c.autor, texto: c.texto, meu: c.meu }))
}

export async function apagarConquista(id: string) {
  const { error } = await supabase.rpc('apagar_conquista', { p_id: id })
  if (error) throw error
}
