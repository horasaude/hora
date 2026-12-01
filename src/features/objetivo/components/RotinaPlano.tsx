import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LinkBrilho } from '@/components/ui'
import type { DetalhePlano } from '../schemas/meuPlano.schema'
import { textos } from '../textos'

const t = textos.pagina

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-[22px] bg-white p-4 shadow-cartao">
      <h3 className="text-[15px] font-bold text-ora">{titulo}</h3>
      {children}
    </div>
  )
}

type Props = { detalhe: DetalhePlano; temaId: string | null }

/** Alimentação, treino e aulas do tema do objetivo: o que ela segue durante o plano. */
export function RotinaPlano({ detalhe, temaId }: Props) {
  const { cardapios, rotina } = detalhe
  const aulas = detalhe.etapas.reduce((s, e) => s + e.aulas, 0)
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[19px] font-bold text-verde-escuro">{t.oQueFazer}</h2>
      <div className="grid gap-3 lg:grid-cols-3">
        <Bloco titulo={t.alimentacao}>
          {cardapios.length === 0 ? (
            <p className="text-sm text-suave">{t.semCardapio}</p>
          ) : (
            <>
              <p className="text-sm text-tinta">{t.cardapios(cardapios.length)}</p>
              <ul className="flex flex-col gap-1.5">
                {cardapios.map((c) => (
                  <li key={c.id}>
                    <Link
                      to={`/app/cardapios/${c.id}`}
                      className="text-sm font-semibold text-verde-escuro underline"
                    >
                      {c.titulo}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Bloco>
        <Bloco titulo={t.treino}>
          {rotina ? (
            <>
              <p className="text-sm font-semibold text-tinta">{rotina.nome}</p>
              <p className="text-sm text-suave">{t.rotina(rotina.dias)}</p>
            </>
          ) : (
            <p className="text-sm text-suave">{t.semRotina}</p>
          )}
          <LinkBrilho tom="coral" tamanho="sm" to="/app/treinos" className="self-start">
            {t.verTreinos}
          </LinkBrilho>
        </Bloco>
        <Bloco titulo={t.aulasTitulo}>
          <p className="text-sm text-tinta">{t.aulas(aulas)}</p>
          {temaId && (
            <LinkBrilho tamanho="sm" to={`/app/trilha/tema/${temaId}`} className="self-start">
              {t.verAulas}
            </LinkBrilho>
          )}
        </Bloco>
      </div>
    </section>
  )
}
