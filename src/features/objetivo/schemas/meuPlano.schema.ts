import { z } from 'zod'
import { OBJETIVOS_QUIZ } from '@/domain/quiz'
import type { MeuPlano } from '@/domain/meuPlano'

const numero = z.coerce.number().nullable()
const data = z
  .string()
  .nullable()
  .transform((v) => (v ? new Date(v) : null))

const etapa = z.object({ titulo: z.string(), descricao: z.string().default(''), aulas: z.number() })
const rotina = z.object({ nome: z.string(), nivel: z.string(), dias: z.number() })

/** Resposta de meu_plano(): null quando a aluna está sem acesso. */
export const esquemaMeuPlano = z
  .object({
    objetivo: z.enum(OBJETIVOS_QUIZ).nullable(),
    tema: z.object({ id: z.string(), titulo: z.string(), chave: z.string() }).nullable(),
    peso_inicial: numero,
    peso_meta: numero,
    peso_atual: numero,
    inicio: data,
    fim: data,
    objetivo_em: data.default(null),
    etapas: z.array(etapa).default([]),
    cardapios: z.array(z.object({ id: z.string(), titulo: z.string() })).default([]),
    rotina: rotina.nullable().default(null),
  })
  .nullable()
  .transform((r) =>
    r
      ? {
          tema: r.tema,
          plano: {
            objetivo: r.objetivo,
            pesoInicial: r.peso_inicial,
            pesoMeta: r.peso_meta,
            pesoAtual: r.peso_atual,
            inicio: r.inicio,
            fim: r.fim,
          } satisfies MeuPlano,
          detalhe: {
            objetivoEm: r.objetivo_em,
            etapas: r.etapas,
            cardapios: r.cardapios,
            rotina: r.rotina,
          },
        }
      : null,
  )

export type PlanoDaAluna = z.infer<typeof esquemaMeuPlano>
export type DetalhePlano = NonNullable<PlanoDaAluna>['detalhe']
