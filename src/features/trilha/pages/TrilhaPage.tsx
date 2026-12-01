import { EtiquetaBrilho, Vazio } from '@/components/ui'
import { AcessoPausado } from '@/features/auth'
import { useMeuPlano } from '@/features/objetivo'
import type { TemaTrilha } from '@/domain/trilha'
import { ComeceAqui } from '../components/ComeceAqui'
import { EstadoAluna } from '../components/EstadoAluna'
import { ListaTemas } from '../components/ListaTemas'
import { useTrilha } from '../hooks/useTrilha'
import { textos } from '../textos'

const t = textos.sequencia

/** Lista com título; some quando não tem tema. */
function Grupo({ titulo, temas, dia }: { titulo: string; temas: TemaTrilha[]; dia: number }) {
  if (temas.length === 0) return null
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-[17px] font-bold text-verde-escuro">{titulo}</h2>
      <ListaTemas temas={temas} dia={dia} />
    </div>
  )
}

/** Comece por aqui: dia da aluna, passos iniciais, a trilha do objetivo e a biblioteca com os outros temas. */
export function TrilhaPage() {
  const trilha = useTrilha()
  const temaObjetivo = useMeuPlano().data?.tema?.id
  if (trilha.isPending) return <EstadoAluna tipo="carregando" />
  if (trilha.isError) return <EstadoAluna tipo="erro" tentar={() => trilha.refetch()} />
  const dados = trilha.data
  if (dados.dia === null)
    return <AcessoPausado padrao={<EstadoAluna tipo="aviso" texto={textos.semAcesso} />} />
  return (
    <section className="flex flex-col gap-5 lg:gap-6">
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-[24px] leading-tight font-bold text-verde-escuro lg:text-[28px]">
            {t.titulo}
          </h1>
          <EtiquetaBrilho tom="verde">{textos.diaN(dados.dia)}</EtiquetaBrilho>
        </div>
        <p className="text-[15px] text-suave">{t.linha}</p>
      </header>
      <ComeceAqui />
      {dados.temas.length === 0 ? (
        <Vazio>{t.vazio}</Vazio>
      ) : (
        <>
          <Grupo
            titulo={t.suaTrilha}
            temas={dados.temas.filter((x) => x.id === temaObjetivo)}
            dia={dados.dia}
          />
          <Grupo
            titulo={t.biblioteca}
            temas={dados.temas.filter((x) => x.id !== temaObjetivo)}
            dia={dados.dia}
          />
        </>
      )}
    </section>
  )
}
