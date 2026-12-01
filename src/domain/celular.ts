/**
 * Celular no formato do Supabase Auth (55 + DDD + número), igual a public.celular_e164 no banco.
 * Celular antigo sem o 9 ganha o 9; fixo ou número incompleto devolve null.
 */
export function celularE164(valor: string): string | null {
  const d = valor.replace(/\D/g, '')
  if (d.length === 13 && d.startsWith('55')) return d
  if (d.length === 11) return `55${d}`
  if (d.length === 10 && d[2]! >= '6') return `55${d.slice(0, 2)}9${d.slice(2)}`
  return null
}
