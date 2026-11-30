import type { UseFormRegisterReturn } from 'react-hook-form'
import { valoresDoPlano } from '@/domain/quiz'
import { formatarPreco } from '@/lib/moeda'
import type { Inscricao } from '../inscricao'
import { textos } from '../textos'

type PlanoQuiz = NonNullable<Inscricao['quiz']>
type Props = {
  quiz: PlanoQuiz
  precos: { mensal: number; primeiro: number }
  campo: UseFormRegisterReturn<'plano'>
}

const t = textos.quiz

/** Plano que veio do quiz: objetivo, meses e as duas formas (cartão mês a mês ou Pix). */
export function ResumoQuiz({ quiz, precos, campo }: Props) {
  const v = valoresDoPlano(quiz.meses, precos.mensal, precos.primeiro)
  const formas = [
    {
      id: 'recorrente',
      nome: t.cartao,
      valor: t.cartaoDetalhe(formatarPreco(v.primeiro), formatarPreco(v.mensal)),
    },
    { id: 'pix', nome: t.pix, valor: formatarPreco(v.total) },
  ]
  return (
    <section>
      <h1 className="text-lg font-semibold text-ora">{textos.produto.nome}</h1>
      <p className="text-sm text-tinta">{t.plano(t.objetivos[quiz.objetivo], quiz.meses)}</p>
      <fieldset className="mt-6">
        <legend className="mb-3 text-sm font-semibold text-ora">{textos.plano.titulo}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {formas.map((f) => (
            <label
              key={f.id}
              className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border border-linha bg-white px-4 py-3 has-checked:border-ora has-checked:ring-1 has-checked:ring-ora"
            >
              <input type="radio" value={f.id} className="size-4 shrink-0 accent-ora" {...campo} />
              <span className="text-sm">
                <span className="block font-semibold text-ora">{f.nome}</span>
                <span className="block text-tinta">{f.valor}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  )
}
