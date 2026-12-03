import { useState } from 'react'
import { Cartao, EtiquetaBrilho } from '@/components/ui'
import { formatarDataHora } from '@/lib/datas'
import type { Conquista } from '../api/mural.api'
import { useAcoesConquista } from '../hooks/useMural'
import { ehTipo, TIPOS, textos as t } from '../textos'
import { ComentariosConquista } from './ComentariosConquista'

const acao = 'min-h-9 rounded-full px-3 text-[13px] font-bold'

function Apagar({ id }: { id: string }) {
  const { apagar } = useAcoesConquista()
  const [certeza, setCerteza] = useState(false)
  return (
    <button
      type="button"
      disabled={apagar.isPending}
      onClick={() => (certeza ? apagar.mutate(id) : setCerteza(true))}
      className={`${acao} ml-auto text-coral`}
    >
      {certeza ? t.confirmarApagar : t.apagar}
    </button>
  )
}

/** Uma conquista: autora, tipo, foto, texto, curtir e comentários. */
export function CartaoConquista({ c }: { c: Conquista }) {
  const { curtir } = useAcoesConquista()
  const [aberto, setAberto] = useState(false)
  return (
    <Cartao className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold text-tinta">
          {c.autor}
          <span className="ml-2 text-xs font-normal text-suave">
            {formatarDataHora(new Date(c.criadoEm))}
          </span>
        </p>
        <EtiquetaBrilho tom="dourado">{ehTipo(c.tipo) ? TIPOS[c.tipo] : c.tipo}</EtiquetaBrilho>
      </div>
      {c.foto && (
        <img
          src={c.foto}
          alt=""
          loading="lazy"
          className="max-h-[420px] w-full rounded-2xl bg-trilho object-cover"
        />
      )}
      <p className="text-[16px] leading-relaxed whitespace-pre-line text-tinta">{c.texto}</p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-pressed={c.curti}
          disabled={curtir.isPending}
          onClick={() => curtir.mutate(c.id)}
          className={`${acao} ${c.curti ? 'brilho brilho-verde' : 'border border-linha text-suave'}`}
        >
          {c.curtidas ? t.curtidas(c.curtidas) : t.curtir}
        </button>
        <button
          type="button"
          aria-expanded={aberto}
          onClick={() => setAberto(!aberto)}
          className={`${acao} border border-linha text-suave`}
        >
          {t.comentarios(c.comentarios)}
        </button>
        {c.minha && <Apagar id={c.id} />}
      </div>
      {aberto && <ComentariosConquista id={c.id} />}
    </Cartao>
  )
}
