import { useEffect, useState } from 'react'
import { iniciarDescanso, type Descanso } from '@/domain/cronometro'
import { duracaoMinutos, tocarNaSerie, type ProgressoTreino } from '@/domain/execucaoTreino'
import type { SeriesMarcadas } from '@/domain/treinos'
import type { ExercicioDoTreino, TreinoCompleto } from '../api/treinos.api'
import { apagarProgresso, hoje, salvarProgresso } from '../progressoLocal'

export type Passo =
  | { tipo: 'orientacoes' | 'aquecimento' | 'alongamento'; texto: string }
  | { tipo: 'exercicio'; indice: number; item: ExercicioDoTreino }

/** Orientações e aquecimento (se houver), um passo por exercício e alongamento (se houver). */
export function montarPassos(t: TreinoCompleto): Passo[] {
  const passos: Passo[] = []
  if (t.orientacoes.trim()) passos.push({ tipo: 'orientacoes', texto: t.orientacoes })
  if (t.aquecimento.trim()) passos.push({ tipo: 'aquecimento', texto: t.aquecimento })
  t.itens.forEach((item, indice) => passos.push({ tipo: 'exercicio', indice, item }))
  if (t.alongamento.trim()) passos.push({ tipo: 'alongamento', texto: t.alongamento })
  return passos
}

function passoPedido(total: number): number | null {
  const pedido = Number(new URLSearchParams(window.location.search).get('passo'))
  return Number.isInteger(pedido) && pedido > 0 ? Math.min(pedido, total - 1) : null
}

/**
 * Estado do treino em execução: passo atual, séries marcadas, início e o descanso aberto.
 * Com `guardar`, o progresso fica no aparelho e continua de onde parou no mesmo dia.
 */
export function useExecucao(
  treino: TreinoCompleto,
  inicial: ProgressoTreino | null,
  guardar: boolean,
) {
  const [passos] = useState(() => montarPassos(treino))
  const [atual, setAtual] = useState(() => passoPedido(passos.length) ?? inicial?.atual ?? 0)
  const [marcadas, setMarcadas] = useState<SeriesMarcadas>(() => inicial?.marcadas ?? {})
  const [inicio] = useState(() => inicial?.inicio ?? Date.now())
  const [descanso, setDescanso] = useState<Descanso | null>(null)
  const [fim, setFim] = useState<number | null>(null)
  const concluido = fim !== null

  useEffect(() => {
    if (guardar && !concluido) salvarProgresso(treino.id, { dia: hoje(), inicio, atual, marcadas })
  }, [guardar, concluido, treino.id, inicio, atual, marcadas])

  /** Toca na bolinha: marca até ela ou desfaz só a última feita; abre o descanso ao marcar. */
  const tocarSerie = (indice: number, serie: number, descansoSegundos: number) => {
    const chave = String(indice)
    const feitas = marcadas[chave] ?? 0
    const novo = tocarNaSerie(feitas, serie)
    if (novo === null) return
    setMarcadas({ ...marcadas, [chave]: novo })
    if (novo > feitas) setDescanso(iniciarDescanso(descansoSegundos, Date.now()))
  }
  const ir = (delta: number) => {
    setDescanso(null)
    setAtual((a) => Math.min(passos.length - 1, Math.max(0, a + delta)))
  }
  return {
    passos,
    atual,
    passo: passos[atual],
    marcadas,
    inicio,
    nadaFeito: Object.values(marcadas).every((n) => !n),
    descanso,
    fecharDescanso: () => setDescanso(null),
    tocarSerie,
    anterior: () => ir(-1),
    proximo: () => ir(1),
    ultimo: atual === passos.length - 1,
    concluido,
    minutos: fim === null ? 0 : duracaoMinutos(inicio, fim),
    concluir: () => {
      apagarProgresso(treino.id)
      setFim(Date.now())
    },
    cancelar: () => apagarProgresso(treino.id),
  }
}
