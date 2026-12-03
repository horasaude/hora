import { useId, useState } from 'react'
import { BotaoBrilho } from '@/components/ui'
import { useComentariosConquista } from '../hooks/useMural'
import { textos as t } from '../textos'

/** Comentários abertos embaixo da conquista, com o campo para comentar. */
export function ComentariosConquista({ id }: { id: string }) {
  const campo = useId()
  const q = useComentariosConquista(id)
  const [texto, setTexto] = useState('')
  const enviar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!texto.trim()) return
    q.comentar.mutate(texto.trim(), { onSuccess: () => setTexto('') })
  }
  return (
    <div className="flex flex-col gap-3 border-t border-linha pt-3">
      <ul className="flex flex-col gap-2 text-[14px] text-tinta">
        {q.isPending && <li className="text-suave">{t.carregando}</li>}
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
          maxLength={300}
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
