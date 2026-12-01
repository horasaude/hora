// Confere a assinatura do gancho de envio do Supabase Auth (padrão Standard Webhooks):
// HMAC-SHA256 de "id.timestamp.corpo" com o segredo do gancho ("v1,whsec_<base64>").

const TOLERANCIA_S = 5 * 60

const paraBytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
const paraBase64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf)))

export async function assinar(segredo: string, id: string, quando: string, corpo: string) {
  const chave = await crypto.subtle.importKey(
    'raw',
    paraBytes(segredo.replace(/^v1,/, '').replace(/^whsec_/, '')),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign(
    'HMAC',
    chave,
    new TextEncoder().encode(`${id}.${quando}.${corpo}`),
  )
  return paraBase64(sig)
}

export type Cabecalhos = { id: string | null; quando: string | null; assinatura: string | null }

/** true só com as três partes, horário dentro de 5 minutos e uma das assinaturas igual. */
export async function assinaturaValida(
  segredo: string,
  c: Cabecalhos,
  corpo: string,
  agoraS = Math.floor(Date.now() / 1000),
): Promise<boolean> {
  if (!segredo || !c.id || !c.quando || !c.assinatura) return false
  const quando = Number(c.quando)
  if (!Number.isFinite(quando) || Math.abs(agoraS - quando) > TOLERANCIA_S) return false
  const esperada = await assinar(segredo, c.id, c.quando, corpo)
  return c.assinatura
    .split(' ')
    .map((p) => p.split(',')[1])
    .some((s) => s !== undefined && s.length === esperada.length && s === esperada)
}
