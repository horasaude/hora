import { z } from 'zod'
import { MESES_PLANO, OBJETIVOS_QUIZ } from '@/domain/quiz'
import { PLANOS, type Plano } from '@/domain/precos'

const CHAVE = 'ora:inscricao'

const esquema = z.object({
  plano: z.enum(PLANOS),
  nome: z.string().max(120),
  email: z.string().max(254),
  whatsapp: z.string().max(20),
  /** Veio do quiz: plano por objetivo, com os meses e a ficha das respostas. */
  quiz: z
    .object({
      meses: z.number().refine((v) => (MESES_PLANO as readonly number[]).includes(v)),
      objetivo: z.enum(OBJETIVOS_QUIZ),
      id: z.string().uuid().optional().catch(undefined),
    })
    .optional(),
})

export type Inscricao = z.infer<typeof esquema>

/**
 * O popup da página de vendas guarda aqui o que a pessoa digitou, e o checkout lê.
 * Fica só na sessão do navegador: dado pessoal nunca vai no endereço da página.
 */
export function salvarInscricao(dados: Inscricao): void {
  try {
    sessionStorage.setItem(CHAVE, JSON.stringify(dados))
  } catch {
    // navegação privada pode bloquear; o checkout abre vazio e a pessoa preenche
  }
}

export function lerInscricao(): Inscricao | null {
  try {
    const r = esquema.safeParse(JSON.parse(sessionStorage.getItem(CHAVE) ?? 'null'))
    return r.success ? r.data : null
  } catch {
    return null
  }
}

export const PLANO_PADRAO: Plano = 'parcelado'
