import { z } from 'zod'
import { linksDasFotos, subirFoto } from '@/lib/fotos'
import { supabase } from '@/lib/supabase'

export const PERIMETROS = [
  'cintura',
  'quadril',
  'braco',
  'antebraco',
  'coxa',
  'panturrilha',
] as const
export type Perimetro = (typeof PERIMETROS)[number]

const COLUNAS =
  'id, dia, status, peso, altura_cm, idade, foto_frente, foto_lado, gordura_pct, cintura, quadril, braco, antebraco, coxa, panturrilha, confianca, motivo, ajustada_por'

export type Avaliacao = {
  id: string
  dia: string
  peso: number
  altura_cm: number
  idade: number
  gordura_pct: number
  confianca: 'alta' | 'media' | 'baixa'
  ajustada: boolean
  frente?: string
  lado?: string
} & Record<Perimetro, number>

/** Avaliações prontas, da mais nova à mais antiga, com o link das fotos. Perfil: de outra aluna (painel). */
export async function buscarAvaliacoes(perfil?: string): Promise<Avaliacao[]> {
  let consulta = supabase.from('avaliacoes_corporais').select(COLUNAS).eq('status', 'pronta')
  if (perfil) consulta = consulta.eq('perfil_id', perfil)
  const { data, error } = await consulta.order('created_at', { ascending: false })
  if (error) throw error
  const linhas = data ?? []
  const links = await linksDasFotos(
    'evolucao',
    linhas.flatMap((a) => [a.foto_frente, a.foto_lado]),
  )
  return linhas.map((a) => ({
    id: a.id,
    dia: a.dia,
    peso: a.peso,
    altura_cm: a.altura_cm,
    idade: a.idade,
    gordura_pct: a.gordura_pct ?? 0,
    confianca: (a.confianca ?? 'media') as Avaliacao['confianca'],
    ajustada: Boolean(a.ajustada_por),
    cintura: a.cintura ?? 0,
    quadril: a.quadril ?? 0,
    braco: a.braco ?? 0,
    antebraco: a.antebraco ?? 0,
    coxa: a.coxa ?? 0,
    panturrilha: a.panturrilha ?? 0,
    frente: links.get(a.foto_frente),
    lado: links.get(a.foto_lado),
  }))
}

export type NovaAvaliacao = {
  peso: number
  altura_cm: number
  idade: number
  frente: File
  lado: File
}

const resposta = z.object({
  ok: z.boolean(),
  id: z.string().optional(),
  status: z.enum(['pronta', 'refazer']).optional(),
  motivo: z.string().nullish(),
  erro: z.string().optional(),
})
export type ResultadoAvaliacao = z.infer<typeof resposta>

/** Sobe as duas fotos na pasta dela e pede a avaliação ao servidor. */
export async function enviarAvaliacao(n: NovaAvaliacao): Promise<ResultadoAvaliacao> {
  const [foto_frente, foto_lado] = await Promise.all([
    subirFoto('evolucao', 'corpo-frente', n.frente),
    subirFoto('evolucao', 'corpo-lado', n.lado),
  ])
  const { data, error } = await supabase.functions.invoke<unknown>('avaliar-corpo', {
    body: { peso: n.peso, altura_cm: n.altura_cm, idade: n.idade, foto_frente, foto_lado },
  })
  if (error) {
    const corpo: unknown = await error.context?.json?.().catch(() => null)
    const lido = resposta.safeParse(corpo)
    if (lido.success) return lido.data
    throw error
  }
  return resposta.parse(data)
}
