import { EtiquetaBrilho } from '@/components/ui'
import { fasesDoPlano } from '@/domain/fasesDoPlano'
import type { DetalhePlano } from '../schemas/meuPlano.schema'
import { textos } from '../textos'

const t = textos.pagina

type Props = { etapas: DetalhePlano['etapas']; meses: number; mes: number }

/** As etapas do tema distribuídas pelos meses do plano; a do mês atual fica em destaque. */
export function FasesPlano({ etapas, meses, mes }: Props) {
  const fases = fasesDoPlano(etapas.length, meses, mes)
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[19px] font-bold text-verde-escuro">{t.fases}</h2>
      {etapas.length === 0 && <p className="text-sm text-suave">{t.semFases}</p>}
      <ol className="flex flex-col gap-2.5">
        {etapas.map((e, i) => {
          const f = fases[i]
          if (!f) return null
          return (
            <li
              key={`${i}-${e.titulo}`}
              className={`rounded-[22px] bg-white p-4 shadow-cartao ${f.aberta ? '' : 'opacity-60'} ${f.atual ? 'ring-2 ring-ora' : ''}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold tracking-wide text-suave uppercase">
                  {t.meses(f.de, f.ate)}
                </span>
                {f.atual && <EtiquetaBrilho tom="dourado">{t.agora}</EtiquetaBrilho>}
                {!f.aberta && <span className="text-xs text-suave">{t.depois}</span>}
              </div>
              <p className="mt-1 text-[15px] font-bold text-tinta">{e.titulo}</p>
              {e.descricao && <p className="mt-1 text-sm text-suave">{e.descricao}</p>}
              {e.aulas > 0 && <p className="mt-1 text-xs text-suave">{t.aulas(e.aulas)}</p>}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
