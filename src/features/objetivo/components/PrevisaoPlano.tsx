import { previsaoDoPlano } from '@/domain/fasesDoPlano'
import { progressoKg, type MeuPlano } from '@/domain/meuPlano'
import { textos } from '../textos'
import { EventoMeta } from './EventoMeta'

const t = textos.pagina
const mesAno = (d: Date) => d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
const kg = (v: number | null) => (v === null ? '-' : `${v.toLocaleString('pt-BR')} kg`)

type Props = { plano: MeuPlano; desde: Date; mesesManter?: number }

/** Círculo com o quanto ela já andou até a meta. */
function Circulo({ pct }: { pct: number }) {
  const r = 42
  const volta = 2 * Math.PI * r
  return (
    <div
      className="relative grid size-28 shrink-0 place-items-center"
      role="img"
      aria-label={t.percentual(pct)}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="9" className="stroke-trilho" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={volta}
          strokeDashoffset={volta * (1 - pct / 100)}
          className="stroke-verde-vivo transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <span className="flex flex-col items-center leading-none" aria-hidden>
        <span className="text-[26px] font-bold text-verde-escuro">{pct}%</span>
        <span className="mt-1 text-[11px] font-semibold text-suave">{t.daMeta}</span>
      </span>
    </div>
  )
}

/** Início, momento atual e meta, um embaixo do outro. */
function Pesos({ plano }: { plano: MeuPlano }) {
  const linhas = [
    [t.inicio, plano.pesoInicial],
    [t.atual, plano.pesoAtual],
    [t.meta, plano.pesoMeta],
  ] as const
  return (
    <dl className="flex flex-1 flex-col gap-2">
      {linhas.map(([rotulo, valor], i) => (
        <div key={rotulo} className="flex items-baseline justify-between gap-3">
          <dt className="text-sm text-suave">{rotulo}</dt>
          <dd className={`text-[17px] font-bold ${i === 1 ? 'text-verde-escuro' : 'text-tinta'}`}>
            {kg(valor)}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Topo do plano: objetivo, início, momento atual e meta com o círculo do percentual, e em quanto tempo ela chega. */
export function PrevisaoPlano({ plano, desde, mesesManter }: Props) {
  if (!plano.objetivo) return null
  const prev = previsaoDoPlano(
    plano.objetivo,
    plano.pesoInicial,
    plano.pesoMeta,
    desde,
    mesesManter,
  )
  const manter = plano.objetivo === 'manter'
  const progresso = progressoKg(plano)
  return (
    <section className="flex flex-col gap-4 rounded-[22px] bg-white p-5 shadow-cartao">
      <p className="text-lg font-bold text-tinta">{textos.objetivos[plano.objetivo]}</p>
      {plano.pesoInicial !== null && (
        <div className="flex items-center gap-5">
          <Pesos plano={plano} />
          {!manter && progresso && plano.pesoAtual !== null && <Circulo pct={progresso.pct} />}
        </div>
      )}
      <EventoMeta />
      {prev ? (
        <div className="flex flex-col gap-1 border-t border-linha pt-3">
          <p className="text-[17px] leading-snug font-bold text-verde-escuro">
            {manter ? t.manter(prev.meses) : t.chega(prev.meses)}
          </p>
          {!manter && (
            <p className="text-sm font-semibold text-ora">{t.previsao(mesAno(prev.chegada))}</p>
          )}
          <p className="text-xs text-suave">{t.estimativa}</p>
        </div>
      ) : (
        <p className="text-sm text-tinta">{t.semPeso}</p>
      )}
    </section>
  )
}
