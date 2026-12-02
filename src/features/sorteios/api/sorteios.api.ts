import { supabase } from '@/lib/supabase'

export type MeuSorteio = {
  id: string
  titulo: string
  sorteiaEm: string
  sorteado: boolean
  participo: boolean
  ganhei: boolean
  ganhadora: string | null
  premio: string | null
  detalhe: string | null
}

/** Sorteios abertos e os que saíram nos últimos 7 dias (o banco sorteia os que venceram). */
export async function buscarMeusSorteios(): Promise<MeuSorteio[]> {
  const { data, error } = await supabase.rpc('meus_sorteios')
  if (error) throw error
  return (data ?? []).map((s) => ({
    id: s.id,
    titulo: s.titulo,
    sorteiaEm: s.sorteia_em,
    sorteado: s.sorteado,
    participo: s.participo,
    ganhei: s.ganhei,
    ganhadora: s.ganhadora,
    premio: s.premio,
    detalhe: s.detalhe,
  }))
}
