import { OBJETIVOS, type Objetivo } from '../api/trilhas.api'
import { trilhas as t } from '../textos/trilhas'

type Props = { valor: Objetivo | null; aoMudar: (v: Objetivo | null) => void }

/** Qual objetivo este tema atende: vira a trilha das alunas que escolheram esse objetivo. */
export function CampoObjetivo({ valor, aoMudar }: Props) {
  return (
    <div className="flex flex-col gap-1 text-sm">
      <label htmlFor="tema-objetivo" className="font-medium">
        {t.campo}
      </label>
      <select
        id="tema-objetivo"
        className="min-h-12 rounded-xl border border-linha bg-white px-4 focus:border-ora focus:outline-none"
        value={valor ?? ''}
        onChange={(e) => aoMudar(OBJETIVOS.find((o) => o === e.target.value) ?? null)}
      >
        <option value="">{t.nenhum}</option>
        {OBJETIVOS.map((o) => (
          <option key={o} value={o}>
            {t.objetivos[o]}
          </option>
        ))}
      </select>
    </div>
  )
}
