import { IconeCheck, LinkBrilho } from '@/components/ui'
import { RegistrarTreino } from '@/features/checkin'
import { rapidoDemais } from '@/domain/execucaoTreino'
import { valePontos } from '@/domain/treinos'
import { textos } from '../textos'

const t = textos.concluido

/** Fim do treino: parabéns, séries feitas (menos da metade não pontua, regra no banco), "Registrar com foto" (check-in de Treino, mesma regra) ou fechar. */
type Props = {
  voltar: string
  previa: boolean
  feitas: number
  total: number
  minutos: number
  previsto: number | null
}

export function Concluido({ voltar, previa, feitas, total, minutos, previsto }: Props) {
  return (
    <section className="flex flex-col items-center gap-5 py-10 text-center">
      <span
        className="brilho brilho-coral grid size-20 place-items-center rounded-full"
        aria-hidden
      >
        <IconeCheck className="size-8" />
      </span>
      <h1 className="text-[28px] font-bold text-verde-escuro">{t.titulo}</h1>
      <p className="max-w-sm text-base text-tinta">{t.texto}</p>
      {total > 0 && <p className="text-sm text-suave">{t.series(feitas, total)}</p>}
      {!previa && <p className="text-sm text-suave">{t.durou(minutos)}</p>}
      {!previa && rapidoDemais(minutos, previsto) && (
        <p role="alert" className="max-w-sm text-sm font-bold text-terracota-escuro">
          {t.rapido(minutos)}
        </p>
      )}
      {!valePontos(feitas, total) && (
        <p role="alert" className="text-sm font-bold text-terracota-escuro">
          {t.semPontos}
        </p>
      )}
      {!previa && <RegistrarTreino rotulo={t.foto} />}
      <LinkBrilho to={voltar} tom="cinza">
        {t.fechar}
      </LinkBrilho>
    </section>
  )
}
