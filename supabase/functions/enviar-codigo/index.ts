// Gancho "Send SMS" do Supabase Auth: em vez de SMS, o código de entrada vai pelo WhatsApp
// do ORA (Evolution API, número conectado por QR code). Só o Supabase chama: assinatura obrigatória.
import { json } from '../_shared/servico.ts'
import { assinaturaValida } from './assinatura.ts'
import { esquemaGancho, numeroDoGancho, textoDoCodigo } from './mensagem.ts'

const env = (nome: string) => Deno.env.get(nome) ?? ''

async function enviarWhatsApp(numero: string, texto: string): Promise<boolean> {
  const base = env('EVOLUTION_URL').replace(/\/$/, '')
  const resp = await fetch(
    `${base}/message/sendText/${encodeURIComponent(env('EVOLUTION_INSTANCIA'))}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: env('EVOLUTION_API_KEY') },
      body: JSON.stringify({ number: numero, text: texto }),
      signal: AbortSignal.timeout(15_000),
    },
  ).catch(() => null)
  if (!resp?.ok) console.error('enviar-codigo: Evolution respondeu', resp?.status ?? 'sem resposta')
  return !!resp?.ok
}

const erro = (status: number, mensagem: string) =>
  json({ error: { http_code: status, message: mensagem } }, status)

Deno.serve(async (req) => {
  if (req.method !== 'POST') return erro(405, 'método')
  const corpo = await req.text()
  const valida = await assinaturaValida(
    env('SEND_SMS_HOOK_SECRET'),
    {
      id: req.headers.get('webhook-id'),
      quando: req.headers.get('webhook-timestamp'),
      assinatura: req.headers.get('webhook-signature'),
    },
    corpo,
  )
  if (!valida) return erro(401, 'assinatura')
  let dados: unknown = null
  try {
    dados = JSON.parse(corpo)
  } catch {
    return erro(400, 'corpo')
  }
  const lido = esquemaGancho.safeParse(dados)
  if (!lido.success) return erro(400, 'corpo')
  const enviado = await enviarWhatsApp(
    numeroDoGancho(lido.data.user.phone),
    textoDoCodigo(lido.data.sms.otp),
  )
  return enviado ? json({}) : erro(502, 'Não foi possível enviar o código pelo WhatsApp.')
})
