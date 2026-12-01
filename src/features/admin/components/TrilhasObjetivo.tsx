import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { resumoTrilhas, type Trilha } from '../api/trilhas.api'
import { trilhas as t } from '../textos/trilhas'
import { Estado } from './Estado'

function CartaoTrilha({ trilha }: { trilha: Trilha }) {
  const { tema } = trilha
  const corpo = (
    <>
      <span className="text-[15px] font-bold text-verde-escuro">
        {t.objetivos[trilha.objetivo]}
      </span>
      <span className="text-sm">
        {tema ? (tema.proprio ? tema.titulo : t.usa(tema.titulo)) : t.semTema}
      </span>
      <span className="text-sm text-suave">{t.alunas(trilha.alunas)}</span>
    </>
  )
  const classe = `flex flex-col gap-1 rounded-2xl border p-4 ${tema?.proprio ? 'border-linha bg-white' : 'border-dourado/40 bg-dourado/5'}`
  return tema ? (
    <Link to={`/app/admin/conteudo/${tema.id}`} className={`${classe} hover:border-ora`}>
      {corpo}
    </Link>
  ) : (
    <div className={classe}>{corpo}</div>
  )
}

/** As 4 trilhas por objetivo: qual tema cada uma usa e quantas alunas estão nela. */
export function TrilhasObjetivo() {
  const resumo = useQuery({ queryKey: ['trilhas-objetivo'], queryFn: resumoTrilhas })
  if (resumo.isPending) return <Estado tipo="carregando" />
  if (resumo.isError) return <Estado tipo="erro" tentar={() => resumo.refetch()} />
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[18px] font-bold text-verde-escuro">{t.titulo}</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {resumo.data.map((x) => (
          <CartaoTrilha key={x.objetivo} trilha={x} />
        ))}
      </div>
    </section>
  )
}
