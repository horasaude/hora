// Guarda o lead do quiz da página inicial (contato, objetivo, meses e respostas) e devolve o id,
// que segue para o pedido. Só a service role grava; o site não escreve direto na tabela.
import { cabecalhosCors, origemPermitida } from '../_shared/cors.ts'
import { json, servico } from '../_shared/servico.ts'
import { esquemaQuiz, linhaDoQuiz } from './validar.ts'

const LIMITE_BYTES = 20_000

Deno.serve(async (req) => {
  const origem = req.headers.get('origin') ?? ''
  if (!origemPermitida(origem)) return new Response(null, { status: 403 })
  const cors = cabecalhosCors(origem)
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (req.method !== 'POST') return json({ ok: false }, 405, cors)

  const texto = await req.text()
  if (texto.length > LIMITE_BYTES) return json({ ok: false }, 400, cors)
  let corpo: unknown = null
  try {
    corpo = JSON.parse(texto)
  } catch {
    return json({ ok: false }, 400, cors)
  }
  const lido = esquemaQuiz.safeParse(corpo)
  if (!lido.success) return json({ ok: false }, 400, cors)

  const { data, error } = await servico
    .from('quiz_leads')
    .insert(linhaDoQuiz(lido.data))
    .select('id')
    .single<{ id: string }>()
  if (error || !data) {
    console.error('salvar-quiz: falha ao gravar', error?.code)
    return json({ ok: false }, 500, cors)
  }
  return json({ ok: true, id: data.id }, 200, cors)
})
