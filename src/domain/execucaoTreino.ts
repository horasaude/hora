// Regras do treino em andamento: desfazer só a última série, duração e aviso de treino rápido demais.

/**
 * Novo total de séries feitas ao tocar na bolinha `serie` (0 = primeira).
 * Bolinha à frente marca até ela; a última feita desfaz só ela; as de antes não mudam nada (null).
 */
export function tocarNaSerie(feitas: number, serie: number): number | null {
  if (serie >= feitas) return serie + 1
  if (serie === feitas - 1) return feitas - 1
  return null
}

/** Minutos inteiros entre o início e o fim (nunca negativo). */
export const duracaoMinutos = (inicio: number, fim: number) =>
  Math.max(0, Math.round((fim - inicio) / 60_000))

/** Rápido demais: durou menos da metade do tempo previsto do treino. */
export const rapidoDemais = (minutos: number, previsto: number | null) =>
  previsto !== null && previsto > 0 && minutos * 2 < previsto

/** Progresso guardado no aparelho para continuar de onde parou no mesmo dia. */
export type ProgressoTreino = {
  dia: string
  inicio: number
  atual: number
  marcadas: Record<string, number>
}

export function progressoValido(p: unknown, dia: string): p is ProgressoTreino {
  if (!p || typeof p !== 'object') return false
  const x = p as Partial<ProgressoTreino>
  return (
    x.dia === dia &&
    typeof x.inicio === 'number' &&
    typeof x.atual === 'number' &&
    !!x.marcadas &&
    typeof x.marcadas === 'object'
  )
}
