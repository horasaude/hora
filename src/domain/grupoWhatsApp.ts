// Link do grupo do WhatsApp da comunidade: só convite de grupo (o banco confere a mesma regra).

const CONVITE = /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]{10,40}$/

/** Link limpo (sem espaço e sem o que vem depois de ?) ou null quando não é convite de grupo. */
export function limparLinkGrupo(texto: string): string | null {
  const link = texto.trim().split('?')[0] ?? ''
  return CONVITE.test(link) ? link : null
}
