// Plano completo da aluna: quanto tempo leva até a meta e em que mês entra cada etapa do tema.
import { fimDoPlano, mesesDoPlano, sentidoDoObjetivo, type ObjetivoQuiz } from './quiz'

const MES = 86_400_000 * 30.44

/** Meses até a meta (tabela do quiz) e o dia previsto, contando de quando ela escolheu. */
export function previsaoDoPlano(
  objetivo: ObjetivoQuiz,
  pesoInicial: number | null,
  pesoMeta: number | null,
  desde: Date,
  mesesManter = 6,
) {
  const manter = sentidoDoObjetivo(objetivo) === 'manter'
  if (!manter && (pesoInicial === null || pesoMeta === null)) return null
  const meses = manter ? mesesManter : mesesDoPlano(objetivo, pesoInicial ?? 0, pesoMeta ?? 0)
  return { meses, chegada: fimDoPlano(desde, meses) }
}

/** Mês do plano em que ela está (1 = primeiro), sem passar do total. */
export function mesAtual(desde: Date, agora: Date, meses: number) {
  const passados = Math.floor((agora.getTime() - desde.getTime()) / MES)
  return Math.min(meses, Math.max(1, passados + 1))
}

export type Fase = { de: number; ate: number; atual: boolean; aberta: boolean }

/** Divide os meses entre as etapas, em ordem; cada etapa fica com pelo menos um mês. */
export function fasesDoPlano(etapas: number, meses: number, mes: number): Fase[] {
  return Array.from({ length: etapas }, (_, i) => {
    const de = Math.floor((i * meses) / etapas) + 1
    const ate = Math.max(de, Math.floor(((i + 1) * meses) / etapas))
    return { de, ate, atual: mes >= de && mes <= ate, aberta: mes >= de }
  })
}
