import { z } from 'zod'
import { textos } from '../textos'

const t = textos.dados

/** "72,4" vira 72.4; vazio vira NaN (falha na faixa). */
const decimal = (v: string) => (v.trim() === '' ? Number.NaN : Number(v.trim().replace(',', '.')))

const faixa = (min: number, max: number, campo: string, inteiro = false) =>
  z
    .string()
    .transform(decimal)
    .refine((n) => n >= min && n <= max && (!inteiro || Number.isInteger(n)), t.invalido(campo))

/** Peso, altura e idade dentro das faixas do banco. */
export const esquemaDados = z.object({
  peso: faixa(30, 300, 'o peso'),
  altura_cm: faixa(120, 220, 'a altura em centímetros'),
  idade: faixa(14, 100, 'a idade', true),
})

export type Dados = z.infer<typeof esquemaDados>
