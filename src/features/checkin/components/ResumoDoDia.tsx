import { Link } from 'react-router-dom'
import { useHoje, useMeusCheckins } from '../hooks/useCheckin'
import { useSuplementacao } from '../hooks/useSuplementacao'
import { textos } from '../textos'
import { IconeAgua, IconeDieta, IconeSono, IconeSuplemento, IconeTreino } from './IconesHabito'

const t = textos.seuDia
const QUATRO = [
  { id: 'dieta', Icone: IconeDieta },
  { id: 'treino', Icone: IconeTreino },
  { id: 'agua', Icone: IconeAgua },
  { id: 'sono', Icone: IconeSono },
] as const
const CARTAO =
  'flex flex-col items-center gap-1.5 rounded-2xl border border-linha bg-white px-1 py-2.5 text-center text-[12px] leading-tight font-bold text-tinta'

/** Quinto cartão: suplementação do dia, marcada dentro de Seu dia. */
function Suplementacao() {
  const feito = (useSuplementacao(useHoje()).data ?? []).length > 0
  return (
    <Link to="/app/dia" className={CARTAO} aria-label={t.mini(t.curtos.suplementacao, feito)}>
      <span
        className={`grid size-9 place-items-center rounded-full transition ${feito ? 'bg-verde-vivo text-white' : 'bg-trilho text-suave'}`}
      >
        <IconeSuplemento className="size-5" />
      </span>
      <span aria-hidden className="break-words">
        {t.suplementacao}
      </span>
    </Link>
  )
}

/** Início: "Seu dia" com as 4 bolinhas de hoje (Dieta, Treino, Água, Sono), Suplementação e o Ver tudo. */
export function ResumoDoDia() {
  const meus = useMeusCheckins()
  const hoje = meus.data?.hoje ?? []
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold text-tinta">{t.titulo}</h2>
        <Link to="/app/dia" className="text-[13px] font-bold text-[#167a50] hover:underline">
          {t.verTudo}
        </Link>
      </div>
      <div aria-busy={meus.isPending} className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {QUATRO.map(({ id, Icone }) => {
          const feito = hoje.includes(id)
          return (
            <Link key={id} to="/app/dia" className={CARTAO}>
              <span
                className={`relative grid size-9 place-items-center rounded-full transition ${feito ? 'bg-verde-vivo text-white' : 'bg-trilho text-suave'}`}
              >
                <Icone className="size-5" />
              </span>
              <span aria-hidden>{t.curtos[id]}</span>
              <span className="sr-only">{t.mini(t.curtos[id], feito)}</span>
            </Link>
          )
        })}
        <Suplementacao />
      </div>
    </section>
  )
}
