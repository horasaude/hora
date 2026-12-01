import { supabase } from '@/lib/supabase'

export type ResultadoCodigo = 'enviado' | 'sem-conta' | 'muitas' | 'falhou'

/** Pede o código: o Supabase gera e o gancho enviar-codigo manda pelo WhatsApp. Nunca cria conta. */
export async function pedirCodigo(celular: string): Promise<ResultadoCodigo> {
  const { error } = await supabase.auth.signInWithOtp({
    phone: `+${celular}`,
    options: { shouldCreateUser: false },
  })
  if (!error) return 'enviado'
  if (error.status === 429) return 'muitas'
  if (error.status === 400 || error.status === 422) return 'sem-conta'
  return 'falhou'
}

export async function entrarComCodigo(celular: string, codigo: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    phone: `+${celular}`,
    token: codigo,
    type: 'sms',
  })
  if (error) throw error
}
