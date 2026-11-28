import { z } from 'zod'
import { conferirFoto, type MotivoFoto } from '@/domain/conferenciaFoto'
import { medirFotos, type MedidasFoto } from '@/domain/medidasFoto'
import { linksDasFotos, subirFoto } from '@/lib/fotos'
import { lerCorpo } from '@/lib/poseCorpo'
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
  'id, dia, status, peso, altura_cm, idade, foto_frente, foto_lado, gordura_pct, cintura, quadril, braco, antebraco, coxa, panturrilha, ajustada_por'

export type Avaliacao = {
  id: string
  dia: string
  peso: number
  altura_cm: number
  idade: number
  gordura_pct: number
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
  erro: z.string().optional(),
})
export type ResultadoAvaliacao = z.infer<typeof resposta> & {
  refazer?: { foto: 'frente' | 'lado'; motivo: MotivoFoto }
}

type Medicao =
  { ok: true; medidas: MedidasFoto } | { ok: false; foto: 'frente' | 'lado'; motivo: MotivoFoto }

/** Lê as duas fotos no aparelho: confere cada uma e tira as medidas. */
export async function medirNoAparelho(n: NovaAvaliacao): Promise<Medicao> {
  const frente = await lerCorpo(n.frente)
  const motivoFrente = conferirFoto(frente, 'frente')
  if (motivoFrente) return { ok: false, foto: 'frente', motivo: motivoFrente }
  const lado = await lerCorpo(n.lado)
  const motivoLado = conferirFoto(lado, 'lado')
  if (motivoLado) return { ok: false, foto: 'lado', motivo: motivoLado }
  return medirFotos(frente, lado, n.altura_cm)
}

/** Mede no aparelho, sobe as duas fotos na pasta dela e grava a avaliação no servidor. */
export async function enviarAvaliacao(n: NovaAvaliacao): Promise<ResultadoAvaliacao> {
  const medicao = await medirNoAparelho(n)
  if (!medicao.ok) return { ok: false, refazer: { foto: medicao.foto, motivo: medicao.motivo } }
  const [foto_frente, foto_lado] = await Promise.all([
    subirFoto('evolucao', 'corpo-frente', n.frente),
    subirFoto('evolucao', 'corpo-lado', n.lado),
  ])
  const { peso, altura_cm, idade } = n
  const { data, error } = await supabase.functions.invoke<unknown>('avaliar-corpo', {
    body: { peso, altura_cm, idade, foto_frente, foto_lado, ...medicao.medidas },
  })
  if (error) {
    const corpo: unknown = await error.context?.json?.().catch(() => null)
    const lido = resposta.safeParse(corpo)
    if (lido.success) return lido.data
    throw error
  }
  return resposta.parse(data)
}
