import { linksDasFotos } from '@/lib/fotos'
import { supabase } from '@/lib/supabase'

export type ConquistaPainel = {
  id: string
  autor: string
  texto: string
  foto: string | null
  criadoEm: string
  comentarios: number
}
export type ComentarioPainel = { id: string; autor: string; texto: string }

async function pagina(antes: string | null) {
  const { data, error } = await supabase.rpc('mural', { p_antes: antes, p_minhas: false })
  if (error) throw error
  return data
}

/** Conquistas no ar (60 mais novas) com link da foto. */
export async function listarMuralPainel(): Promise<ConquistaPainel[]> {
  const paginas: ConquistaPainel[] = []
  let antes: string | null = null
  for (let i = 0; i < 3; i++) {
    const data = await pagina(antes)
    const links = await linksDasFotos(
      'mural',
      data.map((d) => d.foto_path),
    )
    for (const d of data)
      paginas.push({
        id: d.id,
        autor: d.autor,
        texto: d.texto,
        foto: d.foto_path ? (links.get(d.foto_path) ?? null) : null,
        criadoEm: d.created_at,
        comentarios: d.comentarios,
      })
    if (data.length < 20) break
    antes = data[data.length - 1]?.created_at ?? null
  }
  return paginas
}

export async function comentariosPainel(id: string): Promise<ComentarioPainel[]> {
  const { data, error } = await supabase.rpc('comentarios_conquista', { p_id: id })
  if (error) throw error
  return data.map((c) => ({ id: c.id, autor: c.autor, texto: c.texto }))
}

export async function ocultarConquista(id: string) {
  const { error } = await supabase.rpc('ocultar_conquista', { p_id: id })
  if (error) throw error
}

export async function ocultarComentarioConquista(id: string) {
  const { error } = await supabase.rpc('ocultar_comentario_conquista', { p_comentario: id })
  if (error) throw error
}
