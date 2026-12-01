import { useGrupo } from '../hooks/useGrupo'
import { textos } from '../textos'

const t = textos.grupo

/** Chamada para o grupo do WhatsApp da comunidade; some enquanto a equipe não colocou o link. */
export function GrupoWhatsApp() {
  const grupo = useGrupo()
  if (!grupo.data) return null
  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-white p-5 shadow-cartao">
      <div className="min-w-0">
        <h2 className="text-[15px] font-bold text-ora">{t.titulo}</h2>
        <p className="text-sm text-suave">{t.texto}</p>
      </div>
      <a
        href={grupo.data}
        target="_blank"
        rel="noopener noreferrer"
        className="brilho brilho-verde inline-flex min-h-9 items-center rounded-full px-4 text-[13px] font-bold"
      >
        {t.entrar}
      </a>
    </section>
  )
}
