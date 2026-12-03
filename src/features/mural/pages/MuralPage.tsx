import { useState } from 'react'
import { BotaoBrilho, Cartao } from '@/components/ui'
import { CartaoConquista } from '../components/CartaoConquista'
import { PublicarConquista } from '../components/PublicarConquista'
import { useMural } from '../hooks/useMural'
import { textos as t } from '../textos'

function Filtro({ minhas, setMinhas }: { minhas: boolean; setMinhas: (v: boolean) => void }) {
  const classe = (ativo: boolean) =>
    `min-h-9 rounded-full px-4 text-[13px] font-bold ${ativo ? 'brilho brilho-verde' : 'border border-linha bg-white text-suave'}`
  return (
    <div className="flex gap-2">
      <button
        type="button"
        aria-pressed={!minhas}
        onClick={() => setMinhas(false)}
        className={classe(!minhas)}
      >
        {t.todas}
      </button>
      <button
        type="button"
        aria-pressed={minhas}
        onClick={() => setMinhas(true)}
        className={classe(minhas)}
      >
        {t.minhas}
      </button>
    </div>
  )
}

/** Mural de conquistas da comunidade: fica guardado, a turma curte e comenta. */
export function MuralPage() {
  const [minhas, setMinhas] = useState(false)
  const q = useMural(minhas)
  const itens = q.data?.pages.flat() ?? []
  return (
    <section className="flex flex-col gap-5 lg:gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[28px] leading-tight font-bold text-verde-escuro max-lg:sr-only lg:text-[30px]">
          {t.titulo}
        </h1>
        <PublicarConquista />
      </header>
      <Filtro minhas={minhas} setMinhas={setMinhas} />
      {q.isPending && <p className="text-sm text-suave">{t.carregando}</p>}
      {q.isError && (
        <Cartao className="flex flex-col items-start gap-3 text-sm">
          <p role="alert">{t.erroCarregar}</p>
          <BotaoBrilho tom="cinza" onClick={() => q.refetch()}>
            {t.tentar}
          </BotaoBrilho>
        </Cartao>
      )}
      {q.isSuccess && itens.length === 0 && (
        <Cartao className="py-12 text-center text-sm text-suave">{t.vazio}</Cartao>
      )}
      <ul className="grid gap-4 lg:grid-cols-2">
        {itens.map((c) => (
          <li key={c.id}>
            <CartaoConquista c={c} />
          </li>
        ))}
      </ul>
      {q.hasNextPage && (
        <BotaoBrilho
          tom="cinza"
          className="self-center"
          disabled={q.isFetchingNextPage}
          onClick={() => void q.fetchNextPage()}
        >
          {t.verMais}
        </BotaoBrilho>
      )}
    </section>
  )
}
