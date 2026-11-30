// Confere se a foto serve antes de medir: corpo inteiro, pessoa perto o bastante e posição certa.
import { limitesVerticais, type Mascara, type Ponto } from './silhueta'

/** Pontos do corpo (MediaPipe Pose): nariz, ombros, cotovelos, punhos, quadris, joelhos, tornozelos. */
export const P = {
  nariz: 0,
  ombroE: 11,
  ombroD: 12,
  cotoveloE: 13,
  cotoveloD: 14,
  punhoE: 15,
  punhoD: 16,
  quadrilE: 23,
  quadrilD: 24,
  joelhoE: 25,
  joelhoD: 26,
  tornozeloE: 27,
  tornozeloD: 28,
} as const

export type MotivoFoto =
  | 'sem_pessoa'
  | 'corpo_inteiro'
  | 'longe'
  | 'nao_frente'
  | 'nao_lado'
  | 'bracos'
  | 'pernas'
  | 'braco_lado'

export type Foto = { mascara: Mascara; pontos: Ponto[] }

const VISIVEL = 0.5
const VAZIO: Ponto = { x: 0, y: 0, v: 0 }

/** Ponto pelo número, ou um ponto invisível se faltar. */
export const pt = (p: Ponto[], i: number): Ponto => p[i] ?? VAZIO

/** Lado do corpo mais visível na foto de lado (os pontos do outro lado ficam escondidos). */
export function ladoVisivel(p: Ponto[]): 'E' | 'D' {
  const soma = (ids: number[]) => ids.reduce((s, i) => s + pt(p, i).v, 0)
  const e = soma([P.ombroE, P.quadrilE, P.joelhoE, P.tornozeloE])
  const d = soma([P.ombroD, P.quadrilD, P.joelhoD, P.tornozeloD])
  return e >= d ? 'E' : 'D'
}

/** Motivo para tirar de novo, ou null se a foto serve. */
export function conferirFoto(f: Foto, vista: 'frente' | 'lado'): MotivoFoto | null {
  const { mascara: m, pontos: p } = f
  if (p.length < 29) return 'sem_pessoa'
  const lim = limitesVerticais(m)
  if (!lim) return 'sem_pessoa'
  const alturaPx = lim.base - lim.topo
  if (lim.topo <= 1 || lim.base >= m.altura - 2) return 'corpo_inteiro'
  if (alturaPx < m.altura * 0.5) return 'longe'

  const lado = ladoVisivel(p)
  const ids =
    vista === 'frente'
      ? [
          P.ombroE,
          P.ombroD,
          P.quadrilE,
          P.quadrilD,
          P.joelhoE,
          P.joelhoD,
          P.tornozeloE,
          P.tornozeloD,
        ]
      : lado === 'E'
        ? [P.ombroE, P.quadrilE, P.joelhoE, P.tornozeloE]
        : [P.ombroD, P.quadrilD, P.joelhoD, P.tornozeloD]
  if (ids.some((i) => pt(p, i).v < VISIVEL)) return 'corpo_inteiro'
  if (ids.some((i) => pt(p, i).y < lim.topo || pt(p, i).y > lim.base + 5)) return 'corpo_inteiro'

  const ombros = Math.abs(pt(p, P.ombroE).x - pt(p, P.ombroD).x)
  if (vista === 'frente' && ombros < alturaPx * 0.12) return 'nao_frente'
  if (vista === 'lado' && ombros > alturaPx * 0.09) return 'nao_lado'
  return null
}
