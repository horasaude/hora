import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AvisoErro } from '@/components/ui'
import { letraCombinado, parceiros } from '@/domain/combinados'
import type { ProgressoTreino } from '@/domain/execucaoTreino'
import { seriesDoItem } from '@/domain/series'
import { contarSeries, progressoDoTreino } from '@/domain/treinos'
import type { TreinoCompleto } from '../api/treinos.api'
import { useExecucao } from '../hooks/useExecucao'
import { useRegistrarFeito } from '../hooks/useTreinos'
import { textos } from '../textos'
import { Concluido } from './Concluido'
import { Navegacao, Topo } from './ControlesTreino'
import { Descanso } from './Descanso'
import { PassoExercicio, PassoTexto } from './PassoExercicio'

const t = textos.execucao

/** Letra no bi-set e os nomes dos parceiros (null quando o exercício está sozinho). */
function combinadoDe(treino: TreinoCompleto, i: number) {
  const letra = letraCombinado(treino.itens, i)
  if (!letra) return null
  return {
    letra,
    com: parceiros(treino.itens, i).map((j) => treino.itens[j]?.exercicio.nome ?? ''),
  }
}

function Passo({ x, treino }: { x: ReturnType<typeof useExecucao>; treino: TreinoCompleto }) {
  const p = x.passo
  if (!p) return null
  if (p.tipo !== 'exercicio') return <PassoTexto titulo={t[p.tipo]} texto={p.texto} />
  return (
    <PassoExercicio
      item={p.item}
      aerobico={treino.categoria === 'aerobico'}
      combinado={combinadoDe(treino, p.indice)}
      feitas={x.marcadas[String(p.indice)] ?? 0}
      aoTocar={(s) =>
        x.tocarSerie(
          p.indice,
          s,
          seriesDoItem(p.item)[s]?.descanso_segundos ?? p.item.descanso_segundos,
        )
      }
    />
  )
}

type Props = {
  treino: TreinoCompleto
  voltar: string
  previa: boolean
  inicial: ProgressoTreino | null
}

/** O treino passo a passo; guarda o progresso no aparelho e registra ao concluir. */
export function Execucao({ treino, voltar, previa, inicial }: Props) {
  const x = useExecucao(treino, inicial, !previa)
  const navegar = useNavigate()
  const registrar = useRegistrarFeito()
  const [som, setSom] = useState(true)
  const porItem = treino.itens.map((i) => seriesDoItem(i).length)
  const series = progressoDoTreino(x.marcadas, porItem)
  const pct = Math.max(series, Math.round((x.atual / Math.max(1, x.passos.length)) * 100))
  if (x.concluido)
    return (
      <Concluido
        voltar={voltar}
        previa={previa}
        minutos={x.minutos}
        previsto={treino.duracao_minutos}
        {...contarSeries(x.marcadas, porItem)}
      />
    )
  const concluir = () =>
    previa
      ? x.concluir()
      : registrar.mutate(
          { treino: treino.id, series: x.marcadas, inicio: x.inicio },
          { onSuccess: x.concluir },
        )
  return (
    <div className="flex flex-col gap-5">
      <Topo
        voltar={voltar}
        passo={t.passo(x.atual + 1, x.passos.length)}
        pct={pct}
        nome={treino.nome}
      />
      <Passo x={x} treino={treino} />
      {x.descanso && (
        <Descanso d={x.descanso} som={som} aoMudarSom={setSom} aoFechar={x.fecharDescanso} />
      )}
      <AvisoErro texto={registrar.isError ? t.erroSalvar : null} />
      <Navegacao x={x} concluir={concluir} ocupado={registrar.isPending} />
      {!previa && x.nadaFeito && (
        <button
          type="button"
          onClick={() => {
            x.cancelar()
            void navegar(voltar)
          }}
          className="self-center pb-4 text-[13px] text-suave underline"
        >
          {t.cancelar}
        </button>
      )}
    </div>
  )
}
