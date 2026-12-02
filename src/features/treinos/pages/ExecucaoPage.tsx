import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Voltar } from '@/components/ui'
import type { ProgressoTreino } from '@/domain/execucaoTreino'
import type { TreinoCompleto } from '../api/treinos.api'
import { Estado } from '../components/Estado'
import { Execucao } from '../components/Execucao'
import { TreinoFinalizado } from '../components/TreinoFinalizado'
import { useFeitoHoje, useRetomar } from '../hooks/useFeitoHoje'
import { useVoltarTreinos } from '../hooks/useLinkTreino'
import { useTreino } from '../hooks/useTreinos'
import { usePreviaTreinos } from '../previa'
import { hoje, lerProgresso } from '../progressoLocal'
import { textos } from '../textos'

/** Antes de começar: treino já finalizado hoje abre a tela de Retomar; senão continua de onde parou. */
function Portao({ treino, voltar }: { treino: TreinoCompleto; voltar: string }) {
  const previa = Boolean(usePreviaTreinos())
  const feito = useFeitoHoje(treino.id, !previa)
  const retomar = useRetomar(treino.id)
  const [retomado, setRetomado] = useState<ProgressoTreino | null>(null)
  const [salvo] = useState(() => (previa ? null : lerProgresso(treino.id)))
  if (!previa && feito.isPending) return <Estado tipo="carregando" />
  if (!previa && feito.isError) return <Estado tipo="erro" tentar={() => feito.refetch()} />
  if (!previa && feito.data?.concluido && !retomado)
    return (
      <TreinoFinalizado
        voltar={voltar}
        retomado={feito.data.retomado}
        ocupado={retomar.isPending}
        erro={retomar.isError}
        retomar={() =>
          retomar.mutate(undefined, {
            onSuccess: (marcadas) =>
              setRetomado({ dia: hoje(), inicio: Date.now(), atual: 0, marcadas }),
          })
        }
      />
    )
  return (
    <Execucao
      key={retomado ? 'retomado' : 'novo'}
      treino={treino}
      voltar={voltar}
      previa={previa}
      inicial={retomado ?? salvo}
    />
  )
}

/** Treino em execução: tela cheia no celular, coluna central no computador. */
export function ExecucaoPage() {
  const { treinoId = '' } = useParams()
  const treino = useTreino(treinoId)
  const voltar = useVoltarTreinos()
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-white px-5 pt-5 font-sistema lg:static lg:z-auto lg:mx-auto lg:max-w-2xl lg:overflow-visible lg:p-0">
      {!treino.data && (
        <Voltar para={voltar} rotulo={textos.execucao.sair}>
          {textos.execucao.sair}
        </Voltar>
      )}
      {treino.isPending ? (
        <Estado tipo="carregando" />
      ) : treino.isError ? (
        <Estado tipo="erro" tentar={() => treino.refetch()} />
      ) : !treino.data ? (
        <Estado tipo="vazio" texto={textos.semRotina} />
      ) : (
        <Portao treino={treino.data} voltar={voltar} />
      )}
    </div>
  )
}
