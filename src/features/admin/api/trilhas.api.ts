import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { ok } from './conteudo.api'

export const OBJETIVOS = ['sem_caneta', 'caneta', 'massa', 'manter'] as const
export type Objetivo = (typeof OBJETIVOS)[number]

const esquemaTrilha = z.object({
  objetivo: z.enum(OBJETIVOS),
  tema: z.object({ id: z.string(), titulo: z.string(), proprio: z.boolean() }).nullable(),
  alunas: z.number(),
})
export type Trilha = z.infer<typeof esquemaTrilha>

/** As 4 trilhas: o tema que cada objetivo usa e quantas alunas escolheram. */
export async function resumoTrilhas(): Promise<Trilha[]> {
  const dados = ok(await supabase.rpc('resumo_trilhas'))
  return z.array(esquemaTrilha).nullable().parse(dados) ?? []
}

/** Liga o tema a um objetivo (ou a nenhum). O objetivo sai do tema que o tinha antes. */
export async function salvarObjetivoDoTema(id: string, objetivo: Objetivo | null) {
  if (objetivo)
    ok(
      await supabase
        .from('temas')
        .update({ objetivo: null })
        .eq('objetivo', objetivo)
        .neq('id', id),
    )
  ok(await supabase.from('temas').update({ objetivo }).eq('id', id))
}
