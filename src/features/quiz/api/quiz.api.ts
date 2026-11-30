import { z } from 'zod'
import { env } from '@/lib/env'
import type { Utms } from '@/lib/utm'
import type { Respostas } from '../tipos'

const URL_FUNCAO = `${env.VITE_SUPABASE_URL}/functions/v1/salvar-quiz`

export type NovoQuiz = {
  nome: string
  email: string
  whatsapp: string
  objetivo: string
  meses: number
  respostas: Respostas
  utms: Utms
}

/**
 * Guarda as respostas e o contato assim que ela passa do WhatsApp: vira lead mesmo sem comprar.
 * Devolve o id do quiz, que segue para o pedido; se falhar, o quiz continua sem ele.
 */
export async function salvarQuiz(q: NovoQuiz): Promise<string | null> {
  try {
    const r = await fetch(URL_FUNCAO, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(q),
    })
    const lido = z.object({ id: z.string().uuid() }).safeParse(await r.json())
    return lido.success ? lido.data.id : null
  } catch {
    return null
  }
}
