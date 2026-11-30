import type { Plano, Precos } from '@/domain/precos'
import { valoresDoPlano } from '@/domain/quiz'
import { formatarPreco } from '@/lib/moeda'
import type { Inscricao } from '../inscricao'
import { textos } from '../textos'

/** Total do parcelado: o mesmo em qualquer número de parcelas. */
export const totalParcelado = (p: Precos) => p.parceladoCentavos * p.parcelas

/** Como o valor de cada plano aparece no checkout (no parcelado, nas parcelas escolhidas). */
export function valorDoPlano(p: Precos, plano: Plano, parcelas = p.parcelas): string {
  if (plano === 'pix') return formatarPreco(p.pixCentavos)
  if (plano === 'recorrente') return formatarPreco(p.recorrenteCentavos)
  const n = Number.isInteger(parcelas) && parcelas >= 1 && parcelas <= 12 ? parcelas : p.parcelas
  return `${n}x de ${formatarPreco(Math.round(totalParcelado(p) / n))}`
}

/** Valor que aparece no botão de cada forma: 1º mês no cartão, total no Pix. */
export function valorQuiz(
  quiz: NonNullable<Inscricao['quiz']>,
  p: { mensal: number; primeiro: number },
  plano: string,
): string {
  const v = valoresDoPlano(quiz.meses, p.mensal, p.primeiro)
  return plano === 'pix'
    ? formatarPreco(v.total)
    : textos.quiz.cartaoValor(formatarPreco(v.primeiro))
}
