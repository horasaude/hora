// Progresso do treino guardado no aparelho: sair e voltar continua de onde parou, no mesmo dia.
import { progressoValido, type ProgressoTreino } from '@/domain/execucaoTreino'
import { diaEmBrasilia } from '@/lib/datas'

const chave = (treino: string) => `ora:treino:${treino}`
export const hoje = () => diaEmBrasilia(new Date())

export function lerProgresso(treino: string): ProgressoTreino | null {
  try {
    const p: unknown = JSON.parse(localStorage.getItem(chave(treino)) ?? 'null')
    return progressoValido(p, hoje()) ? p : null
  } catch {
    return null
  }
}

export function salvarProgresso(treino: string, p: ProgressoTreino) {
  try {
    localStorage.setItem(chave(treino), JSON.stringify(p))
  } catch {
    /* sem espaço no aparelho: segue sem guardar */
  }
}

export const apagarProgresso = (treino: string) => localStorage.removeItem(chave(treino))
