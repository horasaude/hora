import { z } from 'zod'
import { REFEICOES, TIPOS_TREINO, textos } from '../textos'

const t = textos.foto
const tipos = TIPOS_TREINO.map((x) => x.id) as [string, ...string[]]

/** Treino: foto obrigatória, uma ou mais atividades da lista (separadas por vírgula) e duração opcional de 1 a 600 minutos. */
export const esquemaTreino = z.object({
  arquivo: z.instanceof(File, { message: t.falta }),
  tipoTreino: z
    .string()
    .refine((v) => v !== '' && v.split(',').every((x) => tipos.includes(x)), t.faltaTipo),
  duracao: z
    .string()
    .trim()
    .transform((v) => (v === '' ? null : Number(v)))
    .refine((v) => v === null || (Number.isInteger(v) && v >= 1 && v <= 600), t.duracaoInvalida),
})

const refeicoes = REFEICOES.map((x) => x.id) as [string, ...string[]]

/** Refeição: foto e qual refeição é (café, almoço, lanche ou jantar). */
export const esquemaRefeicao = z.object({
  arquivo: z.instanceof(File, { message: t.falta }),
  refeicao: z.enum(refeicoes, { message: t.faltaRefeicao }),
})
