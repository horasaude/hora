// Regras do quiz de vendas (página inicial): tamanho do plano, meta, valores e o diagnóstico.
// Sem React e sem rede, para testar no Vitest. A tabela de meses foi aprovada pela dona em 30/11.

export const OBJETIVOS_QUIZ = ['caneta', 'sem_caneta', 'massa', 'manter'] as const
export type ObjetivoQuiz = (typeof OBJETIVOS_QUIZ)[number]

export const MESES_PLANO = [3, 6, 9, 12] as const
export type MesesPlano = (typeof MESES_PLANO)[number]

/** Quem emagrece perde peso; quem ganha massa ganha; quem mantém não tem kg na conta. */
export const sentidoDoObjetivo = (o: ObjetivoQuiz): 'perder' | 'ganhar' | 'manter' =>
  o === 'massa' ? 'ganhar' : o === 'manter' ? 'manter' : 'perder'

/** Faixas em kg (limite de cima de cada faixa): perder 4/8/12, ganhar 2/4/6; acima, 12 meses. */
const FAIXAS = { perder: [4, 8, 12], ganhar: [2, 4, 6] } as const

/**
 * Meses do plano. Perder: até 4 kg 3 meses, até 8 kg 6, até 12 kg 9, mais 12.
 * Ganhar: até 2 kg 3, até 4 kg 6, até 6 kg 9, mais 12. Manter: o que ela escolheu (padrão 6).
 */
export function mesesDoPlano(
  objetivo: ObjetivoQuiz,
  pesoAtual: number,
  pesoMeta: number,
  escolhidos?: MesesPlano,
): MesesPlano {
  const sentido = sentidoDoObjetivo(objetivo)
  if (sentido === 'manter') return escolhidos ?? 6
  const kg = Math.abs(pesoMeta - pesoAtual)
  const i = FAIXAS[sentido].findIndex((limite) => kg <= limite)
  return MESES_PLANO[i === -1 ? 3 : i] ?? 12
}

/** Meta que faz sentido para o objetivo: quem emagrece quer menos peso, quem ganha massa, mais. */
export function metaValida(objetivo: ObjetivoQuiz, pesoAtual: number, pesoMeta: number): boolean {
  if (!(pesoMeta >= 35 && pesoMeta <= 250)) return false
  const sentido = sentidoDoObjetivo(objetivo)
  if (sentido === 'perder') return pesoMeta < pesoAtual
  if (sentido === 'ganhar') return pesoMeta > pesoAtual
  return true
}

/** IMC com uma casa: peso em kg, altura em cm. */
export function imc(pesoKg: number, alturaCm: number): number {
  const m = alturaCm / 100
  return Math.round((pesoKg / (m * m)) * 10) / 10
}

export type FaixaImc = 'abaixo' | 'normal' | 'acima' | 'obesidade'

export function faixaImc(valor: number): FaixaImc {
  if (valor < 18.5) return 'abaixo'
  if (valor < 25) return 'normal'
  if (valor < 30) return 'acima'
  return 'obesidade'
}

/** Dia em que o plano termina: hoje + os meses do plano. */
export function fimDoPlano(hoje: Date, meses: number): Date {
  const fim = new Date(hoje)
  fim.setMonth(fim.getMonth() + meses)
  return fim
}

/** Valores em centavos: 1º mês com o desconto da raspadinha, os outros pelo preço do mês. */
export type ValoresPlano = { primeiro: number; mensal: number; meses: number; total: number }

export function valoresDoPlano(meses: number, mensal: number, primeiro: number): ValoresPlano {
  return { primeiro, mensal, meses, total: primeiro + mensal * (meses - 1) }
}
