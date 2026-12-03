import { useState } from 'react'
import { AvisoErro, BotaoBrilho, Janela } from '@/components/ui'
import type { EventoMeta } from '../api/evento.api'
import { useDefinirEvento } from '../hooks/useEvento'
import { textos } from '../textos'

const t = textos.evento

/** Escolher o evento da meta e a data; Remover apaga. */
export function JanelaEvento({ atual, aoFechar }: { atual: EventoMeta; aoFechar: () => void }) {
  const [e, setE] = useState<EventoMeta>(atual)
  const salvar = useDefinirEvento()
  const gravar = (v: EventoMeta) => salvar.mutate(v, { onSuccess: aoFechar })
  return (
    <Janela
      titulo={t.janela}
      aoFechar={aoFechar}
      rodape={
        <>
          {atual.evento && (
            <BotaoBrilho tom="cinza" onClick={() => gravar({ evento: null, data: null })}>
              {t.remover}
            </BotaoBrilho>
          )}
          <BotaoBrilho
            tom="verde"
            disabled={!e.evento || salvar.isPending}
            onClick={() => gravar(e)}
          >
            {t.salvar}
          </BotaoBrilho>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-bold text-tinta">{t.qual}</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(t.nomes).map(([id, nome]) => (
              <button
                key={id}
                type="button"
                aria-pressed={e.evento === id}
                onClick={() => setE({ ...e, evento: id })}
                className={`min-h-9 rounded-full px-4 text-[13px] font-bold ${e.evento === id ? 'brilho brilho-verde' : 'border border-linha bg-white text-suave'}`}
              >
                {nome}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="flex flex-col gap-1 text-sm font-bold text-tinta">
          {t.quando}
          <input
            type="date"
            value={e.data ?? ''}
            onChange={(x) => setE({ ...e, data: x.target.value || null })}
            className="min-h-11 w-48 rounded-xl border border-linha bg-white px-3 font-normal focus:border-ora focus:outline-none"
          />
        </label>
        <AvisoErro texto={salvar.isError ? t.erro : null} />
      </div>
    </Janela>
  )
}
