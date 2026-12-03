import { useState } from 'react'
import { BotaoBrilho } from '@/components/ui'
import { formatarDataHora } from '@/lib/datas'
import { Estado } from '../../components/Estado'
import type { ConquistaPainel } from '../api/mural.api'
import { useComentariosPainel, useMuralPainel, useOcultarMural } from '../hooks/useMuralPainel'
import { tm } from '../textosMural'

function Ocultar({ aoConfirmar, ocupado }: { aoConfirmar: () => void; ocupado: boolean }) {
  const [certeza, setCerteza] = useState(false)
  return (
    <BotaoBrilho
      tom="coral"
      disabled={ocupado}
      onClick={() => (certeza ? aoConfirmar() : setCerteza(true))}
    >
      {certeza ? tm.confirmar : tm.ocultar}
    </BotaoBrilho>
  )
}

function Comentarios({ id }: { id: string }) {
  const q = useComentariosPainel(id)
  const { comentario } = useOcultarMural()
  if (q.isPending) return null
  if (!q.data?.length) return <p className="text-sm text-suave">{tm.semComentarios}</p>
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {q.data.map((c) => (
        <li key={c.id} className="flex items-center justify-between gap-3">
          <span>
            <b>{c.autor}</b> {c.texto}
          </span>
          <Ocultar ocupado={comentario.isPending} aoConfirmar={() => comentario.mutate(c.id)} />
        </li>
      ))}
    </ul>
  )
}

function Item({ c }: { c: ConquistaPainel }) {
  const { conquista } = useOcultarMural()
  const [aberto, setAberto] = useState(false)
  return (
    <li className="flex flex-col gap-3 rounded-[18px] border border-[#ECEFED] bg-white p-4 shadow-painel">
      <div className="flex items-start justify-between gap-3">
        <p className="font-bold text-tinta">
          {c.autor}
          <span className="ml-2 text-xs font-normal text-suave">
            {formatarDataHora(new Date(c.criadoEm))}
          </span>
        </p>
        <Ocultar ocupado={conquista.isPending} aoConfirmar={() => conquista.mutate(c.id)} />
      </div>
      {c.foto && (
        <img src={c.foto} alt="" loading="lazy" className="max-h-60 rounded-xl object-cover" />
      )}
      <p className="text-sm whitespace-pre-line text-tinta">{c.texto}</p>
      {c.comentarios > 0 && !aberto && (
        <button
          type="button"
          onClick={() => setAberto(true)}
          className="self-start text-sm font-bold text-ora"
        >
          {tm.verComentarios(c.comentarios)}
        </button>
      )}
      {aberto && <Comentarios id={c.id} />}
    </li>
  )
}

/** Conquistas do mural: a equipe oculta a conquista ou o comentário que não cabe. */
export function AbaMural() {
  const lista = useMuralPainel()
  if (lista.isPending) return <Estado tipo="carregando" />
  if (lista.isError) return <Estado tipo="erro" tentar={() => lista.refetch()} />
  if (lista.data.length === 0) return <Estado tipo="vazio" texto={tm.vazio} />
  return (
    <ul className="grid gap-4 lg:grid-cols-2">
      {lista.data.map((c) => (
        <Item key={c.id} c={c} />
      ))}
    </ul>
  )
}
