import { BotaoBrilho, EtiquetaBrilho } from '@/components/ui'
import { formatarDataHora } from '@/lib/datas'
import { Estado } from '../../components/Estado'
import type { AntesDepoisPainel } from '../api/antesDepois.api'
import { useAntesDepoisPainel, useDecidirAntesDepois } from '../hooks/useAntesDepoisPainel'
import { ta } from '../textosAntesDepois'

function Envio({ e }: { e: AntesDepoisPainel }) {
  const decidir = useDecidirAntesDepois()
  return (
    <li className="flex flex-col gap-3 rounded-[18px] border border-[#ECEFED] bg-white p-4 shadow-painel">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold text-tinta">
          {e.nome}
          <span className="ml-2 text-xs font-normal text-suave">
            {formatarDataHora(new Date(e.criadoEm))}
          </span>
        </p>
        <EtiquetaBrilho
          tom={e.status === 'aprovada' ? 'verde' : e.status === 'recusada' ? 'coral' : 'dourado'}
        >
          {ta.status[e.status as keyof typeof ta.status] ?? e.status}
        </EtiquetaBrilho>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {e.fotos.map((f, i) => (
          <figure key={ta.fotos[i]} className="flex flex-col gap-1">
            <a
              href={f ?? undefined}
              target="_blank"
              rel="noreferrer"
              className="block aspect-[3/4] overflow-hidden rounded-xl bg-trilho"
            >
              {f && (
                <img src={f} alt={ta.fotos[i]} loading="lazy" className="size-full object-cover" />
              )}
            </a>
            <figcaption className="text-[11px] text-suave">{ta.fotos[i]}</figcaption>
          </figure>
        ))}
      </div>
      {e.status === 'enviada' && (
        <div className="flex flex-wrap gap-2">
          <BotaoBrilho
            tom="verde"
            disabled={decidir.isPending}
            onClick={() => decidir.mutate({ id: e.id, aprovar: true })}
          >
            {ta.aprovar}
          </BotaoBrilho>
          <BotaoBrilho
            tom="coral"
            disabled={decidir.isPending}
            onClick={() => decidir.mutate({ id: e.id, aprovar: false })}
          >
            {ta.recusar}
          </BotaoBrilho>
        </div>
      )}
    </li>
  )
}

/** Antes e depois das alunas: aprovar dá 1 mês de acesso grátis; as fotos têm autorização de uso. */
export function AbaAntesDepois() {
  const lista = useAntesDepoisPainel()
  if (lista.isPending) return <Estado tipo="carregando" />
  if (lista.isError) return <Estado tipo="erro" tentar={() => lista.refetch()} />
  if (lista.data.length === 0) return <Estado tipo="vazio" texto={ta.vazio} />
  return (
    <ul className="grid gap-4 lg:grid-cols-2">
      {lista.data.map((e) => (
        <Envio key={e.id} e={e} />
      ))}
    </ul>
  )
}
