import { linksDasFotos } from '@/lib/fotos'
import { supabase } from '@/lib/supabase'

const CAMPOS = ['antes_frente', 'antes_lado', 'depois_frente', 'depois_lado'] as const

export type AntesDepoisPainel = {
  id: string
  nome: string
  status: string
  criadoEm: string
  fotos: (string | null)[]
}

/** Envios de antes e depois (pendentes primeiro), com os links das 4 fotos. */
export async function listarAntesDepois(): Promise<AntesDepoisPainel[]> {
  const { data, error } = await supabase
    .from('antes_depois')
    .select(
      'id, status, created_at, antes_frente, antes_lado, depois_frente, depois_lado, perfis(nome)',
    )
    .order('created_at', { ascending: false })
    .limit(60)
  if (error) throw error
  const links = await linksDasFotos(
    'evolucao',
    data.flatMap((d) => CAMPOS.map((c) => d[c])),
  )
  return data
    .map((d) => ({
      id: d.id,
      nome: d.perfis?.nome ?? '-',
      status: d.status,
      criadoEm: d.created_at,
      fotos: CAMPOS.map((c) => links.get(d[c]) ?? null),
    }))
    .sort((a, b) => Number(b.status === 'enviada') - Number(a.status === 'enviada'))
}

/** Aprovar soma 1 mês no acesso dela; recusar só registra. Regra no banco. */
export async function decidirAntesDepois(id: string, aprovar: boolean): Promise<void> {
  const { error } = await supabase.rpc('decidir_antes_depois', {
    p_id: id,
    p_aprovar: aprovar,
    p_motivo: null,
  })
  if (error) throw error
}
