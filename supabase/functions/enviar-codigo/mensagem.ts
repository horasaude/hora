import { z } from 'zod'

/** O que o Supabase Auth manda no gancho de envio: o celular da conta e o código. */
export const esquemaGancho = z.object({
  user: z.object({ phone: z.string().regex(/^\+?\d{12,13}$/) }),
  sms: z.object({ otp: z.string().regex(/^\d{4,10}$/) }),
})

export const numeroDoGancho = (phone: string) => phone.replace(/\D/g, '')

export const textoDoCodigo = (codigo: string) =>
  `Seu código para entrar no ORA é *${codigo}*.\n\nNão passe esse código para ninguém. A equipe do ORA nunca pede ele.`
