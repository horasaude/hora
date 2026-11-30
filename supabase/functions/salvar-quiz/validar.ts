import { z } from 'zod'

const texto = (max: number) => z.string().trim().max(max).optional()

const resposta = z.union([
  z.string().max(200),
  z.number().finite(),
  z.array(z.string().max(60)).max(20),
])

/** Corpo do quiz da página inicial: contato, objetivo, meses do plano e as respostas. */
export const esquemaQuiz = z.object({
  nome: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  whatsapp: z
    .string()
    .transform((v) => v.replace(/\D/g, ''))
    .pipe(z.string().regex(/^\d{10,11}$/)),
  objetivo: z.enum(['caneta', 'sem_caneta', 'massa', 'manter']),
  meses: z.union([z.literal(3), z.literal(6), z.literal(9), z.literal(12)]),
  respostas: z.record(z.string().max(40), resposta).refine((r) => Object.keys(r).length <= 60),
  utms: z
    .object({
      source: texto(200),
      medium: texto(200),
      campaign: texto(200),
      content: texto(200),
      term: texto(200),
    })
    .default({}),
})

export type Quiz = z.infer<typeof esquemaQuiz>

/** Linha da tabela quiz_leads; as UTMs vazias ficam de fora. */
export function linhaDoQuiz(q: Quiz) {
  const utms = Object.fromEntries(Object.entries(q.utms).filter(([, v]) => v))
  return { ...q, utms }
}
