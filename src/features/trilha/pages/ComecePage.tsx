import { LinkBrilho } from '@/components/ui'
import { ComeceAqui } from '../components/ComeceAqui'
import { textos } from '../textos'

const t = textos.pagComece

/** Comece por aqui (/app/comece): a avaliação corporal primeiro e os outros passos iniciais. */
export function ComecePage() {
  return (
    <section className="flex flex-col gap-5 lg:gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-[24px] leading-tight font-bold text-verde-escuro lg:text-[28px]">
          {t.titulo}
        </h1>
        <p className="text-[15px] text-suave">{t.linha}</p>
      </header>
      <ComeceAqui fixo />
      <LinkBrilho to="/app/trilha" tom="cinza" className="self-start">
        {t.aulas}
      </LinkBrilho>
    </section>
  )
}
