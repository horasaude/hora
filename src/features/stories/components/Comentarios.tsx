import { useId, useState } from 'react'
import { BotaoBrilho, Carregando } from '@/components/ui'
import { useComentarios } from '../hooks/useStories'
import { textos as t } from '../textos'

type Props = { id: string; aoFechar: () => void; aoComentar: () => void }

/** Painel branco sobre o story: lista dos comentários e o campo para comentar (o story fica pausado). */
export function Comentarios({ id, aoFechar, aoComentar }: Props) {
  const campo = useId()
  const q = useComentarios(id)
  const [texto, setTexto] = useState('')
  const enviar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!texto.trim()) return
    q.comentar.mutate(texto.trim(), {
      onSuccess: () => {
        setTexto('')
        aoComentar()
      },
    })
  }
  return (
    <div className="flex max-h-[55vh] flex-col gap-3 rounded-2xl bg-white p-4 text-tinta">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-bold">{t.comentarios}</h2>
        <button
          type="button"
          onClick={aoFechar}
          aria-label={t.fechar}
          className="grid size-8 place-items-center text-xl"
        >
          ×
        </button>
      </div>
      {q.isPending && <Carregando texto={t.comentarios} blocos={1} />}
      <ul className="flex flex-col gap-2 overflow-y-auto text-[14px]">
        {q.isSuccess && q.data.length === 0 && <li className="text-suave">{t.semComentarios}</li>}
        {q.data?.map((c) => (
          <li key={c.id}>
            <b>{c.autor}</b> {c.texto}
          </li>
        ))}
      </ul>
      <form onSubmit={enviar} className="flex items-center gap-2">
        <label htmlFor={campo} className="sr-only">
          {t.comentar}
        </label>
        <input
          id={campo}
          maxLength={200}
          value={texto}
          placeholder={t.comentar}
          onChange={(e) => setTexto(e.target.value)}
          className="min-h-9 flex-1 rounded-full border border-linha px-4 text-[15px] focus:border-ora focus:outline-none"
        />
        <BotaoBrilho type="submit" disabled={q.comentar.isPending || !texto.trim()}>
          {t.enviar}
        </BotaoBrilho>
      </form>
    </div>
  )
}
