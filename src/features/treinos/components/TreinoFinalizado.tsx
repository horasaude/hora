import { AvisoErro, BotaoBrilho, IconeCheck, LinkBrilho } from '@/components/ui'
import { textos } from '../textos'

const t = textos.finalizado

type Props = {
  voltar: string
  retomado: boolean
  retomar: () => void
  ocupado: boolean
  erro: boolean
}

/** Treino já finalizado hoje: Retomar uma vez (regra no banco) ou voltar. */
export function TreinoFinalizado({ voltar, retomado, retomar, ocupado, erro }: Props) {
  return (
    <section className="flex flex-col items-center gap-5 py-10 text-center">
      <span
        className="brilho brilho-coral grid size-20 place-items-center rounded-full"
        aria-hidden
      >
        <IconeCheck className="size-8" />
      </span>
      <h1 className="text-[24px] font-bold text-verde-escuro">{t.titulo}</h1>
      <p className="max-w-sm text-base text-tinta">{retomado ? t.jaRetomado : t.texto}</p>
      {!retomado && (
        <BotaoBrilho tom="coral" disabled={ocupado} onClick={retomar}>
          {t.retomar}
        </BotaoBrilho>
      )}
      <AvisoErro texto={erro ? t.erro : null} />
      <LinkBrilho to={voltar} tom="cinza">
        {textos.concluido.fechar}
      </LinkBrilho>
    </section>
  )
}
