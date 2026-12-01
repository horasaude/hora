// Progresso do plano por objetivo: quanto já foi (em kg), mês do plano e quanto falta para acabar.
import type { ObjetivoQuiz } from './quiz'
import { sentidoDoObjetivo } from './quiz'

export type MeuPlano = {
  objetivo: ObjetivoQuiz | null
  pesoInicial: number | null
  pesoMeta: number | null
  pesoAtual: number | null
  inicio: Date | null
  fim: Date | null
}

const DIA = 86_400_000
/** A partir de quantos dias do fim o app oferece continuar. */
export const AVISO_FIM_DIAS = 15

const arred = (v: number) => Math.round(v * 10) / 10

/** Kg que já foram na direção da meta e quanto da distância isso representa (0 a 100). */
export function progressoKg(p: MeuPlano) {
  const { objetivo, pesoInicial: ini, pesoMeta: meta } = p
  const atual = p.pesoAtual ?? ini
  if (!objetivo || ini === null || meta === null || atual === null) return null
  const sentido = sentidoDoObjetivo(objetivo)
  if (sentido === 'manter') {
    const diferenca = arred(atual - meta)
    return { sentido, feitos: 0, faltam: 0, pct: Math.abs(diferenca) <= 1 ? 100 : 0, diferenca }
  }
  const total = Math.abs(meta - ini)
  const feitos = Math.max(0, arred(sentido === 'perder' ? ini - atual : atual - ini))
  const pct = total === 0 ? 100 : Math.min(100, Math.round((feitos / total) * 100))
  return { sentido, feitos, faltam: arred(Math.max(0, total - feitos)), pct, diferenca: 0 }
}

/** Mês do plano (1 = primeiro), total de meses e dias até acabar. */
export function tempoDoPlano(p: MeuPlano, agora: Date) {
  if (!p.inicio || !p.fim) return null
  const meses = Math.max(1, Math.round((p.fim.getTime() - p.inicio.getTime()) / (DIA * 30.44)))
  const passados = Math.floor((agora.getTime() - p.inicio.getTime()) / (DIA * 30.44))
  const mes = Math.min(meses, Math.max(1, passados + 1))
  const diasParaFim = Math.max(0, Math.ceil((p.fim.getTime() - agora.getTime()) / DIA))
  return { mes, meses, diasParaFim, acabando: diasParaFim <= AVISO_FIM_DIAS }
}
