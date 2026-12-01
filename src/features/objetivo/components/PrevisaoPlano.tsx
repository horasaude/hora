import { previsaoDoPlano } from '@/domain/fasesDoPlano'
import type { MeuPlano } from '@/domain/meuPlano'
import { textos } from '../textos'

const t = textos.pagina
const mesAno = (d: Date) => d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

type Props = { plano: MeuPlano; desde: Date; mesesManter?: number }

/** Topo do plano: objetivo, de quanto para quanto e em quanto tempo ela chega. */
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
  return (
    <section className="flex flex-col gap-2 rounded-[22px] bg-white p-5 shadow-cartao">
      <p className="text-lg font-bold text-tinta">{textos.objetivos[plano.objetivo]}</p>
      {!manter && plano.pesoInicial !== null && plano.pesoMeta !== null && (
        <p className="text-sm text-suave">
          {textos.cartao.meta(plano.pesoInicial, plano.pesoMeta)}
        </p>
      )}
      {prev ? (
        <>
          <p className="mt-1 text-[22px] leading-tight font-bold text-verde-escuro">
            {manter ? t.manter(prev.meses) : t.chega(prev.meses)}
          </p>
          {!manter && (
            <p className="text-sm font-semibold text-ora">{t.previsao(mesAno(prev.chegada))}</p>
          )}
          <p className="text-xs text-suave">{t.estimativa}</p>
        </>
      ) : (
        <p className="text-sm text-tinta">{t.semPeso}</p>
      )}
    </section>
  )
}
