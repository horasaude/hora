import { useQuery } from '@tanstack/react-query'
import { buscarPerfilTurma } from '../api/stories.api'
import { textos as t } from '../textos'

/** Cartão da colega: foto, nome e bio (aparece ao tocar no nome dela no story). */
export function PerfilTurma({ perfilId, aoFechar }: { perfilId: string; aoFechar: () => void }) {
  const q = useQuery({
    queryKey: ['perfil-turma', perfilId],
    queryFn: () => buscarPerfilTurma(perfilId),
  })
  const p = q.data
  return (
    <div
      role="dialog"
      aria-label={p?.nome ?? t.perfil}
      className="absolute inset-x-3 top-24 z-20 flex items-center gap-3 rounded-2xl bg-white p-4 text-tinta shadow-menu"
    >
      <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-salvia-suave text-lg font-bold text-ora">
        {p?.foto ? (
          <img src={p.foto} alt="" className="size-full object-cover" />
        ) : (
          (p?.nome ?? '').slice(0, 1).toUpperCase()
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-bold">
          {q.isPending ? t.carregandoPerfil : (p?.nome ?? t.perfil)}
        </p>
        {p && <p className="text-[14px] text-suave">{p.bio ?? t.semBio}</p>}
        {q.isError && <p className="text-[14px] text-suave">{t.erroPerfil}</p>}
      </div>
      <button
        type="button"
        onClick={aoFechar}
        aria-label={t.fechar}
        className="grid size-9 place-items-center text-2xl text-suave"
      >
        ×
      </button>
    </div>
  )
}
