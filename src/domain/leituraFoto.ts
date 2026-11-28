// Leitura das duas fotos em pixels: larguras na de frente, profundidades na de lado.
import { ladoVisivel, P, pt, type Foto } from './conferenciaFoto'
import type { MedidasFoto } from './medidasFoto'
import {
  entre,
  extremoNaFaixa,
  larguraEm,
  trechosDaLinha,
  type Mascara,
  type Ponto,
} from './silhueta'

export type Larguras = Record<keyof MedidasFoto, number> & { fracaoCintura: number }

/** Largura do quadril: de ponta a ponta dos trechos perto do quadril (pernas juntas no meio). */
function larguraQuadril(m: Mascara, y: number, centro: number, raio: number): number {
  const perto = trechosDaLinha(m, y).filter((t) => Math.abs((t.ini + t.fim) / 2 - centro) <= raio)
  const [primeiro, ultimo] = [perto[0], perto.at(-1)]
  return primeiro && ultimo ? ultimo.fim - primeiro.ini + 1 : 0
}

const media = (a: number, b: number) => (a && b ? (a + b) / 2 : a || b)

function membro(m: Mascara, a: Ponto, b: Ponto, de: number, ate: number) {
  return extremoNaFaixa(
    m,
    entre(a, b, de).y,
    entre(a, b, ate).y,
    (y) => {
      const t = (y - a.y) / (b.y - a.y || 1)
      return a.x + (b.x - a.x) * t
    },
    'maior',
  ).largura
}

/** Larguras em pixels na foto de frente. */
export function lerFrente({ mascara: m, pontos: p }: Foto): Larguras {
  const ombro = entre(pt(p, P.ombroE), pt(p, P.ombroD), 0.5)
  const quadril = entre(pt(p, P.quadrilE), pt(p, P.quadrilD), 0.5)
  const joelho = entre(pt(p, P.joelhoE), pt(p, P.joelhoD), 0.5)
  const tronco = quadril.y - ombro.y
  const xTronco = (y: number) => entre(ombro, quadril, (y - ombro.y) / (tronco || 1)).x
  const cintura = extremoNaFaixa(
    m,
    ombro.y + 0.45 * tronco,
    ombro.y + 0.85 * tronco,
    xTronco,
    'menor',
  )
  const raio = Math.abs(pt(p, P.quadrilE).x - pt(p, P.quadrilD).x) * 1.1
  let quadrilLarg = 0
  for (
    let y = quadril.y - 0.1 * (joelho.y - quadril.y);
    y <= quadril.y + 0.3 * (joelho.y - quadril.y);
    y++
  ) {
    quadrilLarg = Math.max(quadrilLarg, larguraQuadril(m, y, quadril.x, raio))
  }
  const coxa = (q: Ponto, j: Ponto) => larguraEm(m, entre(q, j, 0.5).y, entre(q, j, 0.5).x)
  return {
    cintura: cintura.largura,
    fracaoCintura: (cintura.y - ombro.y) / (tronco || 1),
    quadril: quadrilLarg,
    coxa: media(
      coxa(pt(p, P.quadrilE), pt(p, P.joelhoE)),
      coxa(pt(p, P.quadrilD), pt(p, P.joelhoD)),
    ),
    panturrilha: media(
      membro(m, pt(p, P.joelhoE), pt(p, P.tornozeloE), 0.2, 0.5),
      membro(m, pt(p, P.joelhoD), pt(p, P.tornozeloD), 0.2, 0.5),
    ),
    braco: media(
      larguraEm(
        m,
        entre(pt(p, P.ombroE), pt(p, P.cotoveloE), 0.5).y,
        entre(pt(p, P.ombroE), pt(p, P.cotoveloE), 0.5).x,
      ),
      larguraEm(
        m,
        entre(pt(p, P.ombroD), pt(p, P.cotoveloD), 0.5).y,
        entre(pt(p, P.ombroD), pt(p, P.cotoveloD), 0.5).x,
      ),
    ),
    antebraco: media(
      membro(m, pt(p, P.cotoveloE), pt(p, P.punhoE), 0.1, 0.45),
      membro(m, pt(p, P.cotoveloD), pt(p, P.punhoD), 0.1, 0.45),
    ),
  }
}

/** Profundidades em pixels na foto de lado; a cintura fica na mesma altura achada na de frente. */
export function lerLado({ mascara: m, pontos: p }: Foto, fracaoCintura: number) {
  const l = ladoVisivel(p)
  const e = l === 'E'
  const ombro = pt(p, e ? P.ombroE : P.ombroD)
  const quadril = pt(p, e ? P.quadrilE : P.quadrilD)
  const joelho = pt(p, e ? P.joelhoE : P.joelhoD)
  const tornozelo = pt(p, e ? P.tornozeloE : P.tornozeloD)
  const naCintura = entre(ombro, quadril, fracaoCintura)
  const coxa = entre(quadril, joelho, 0.5)
  const perna = joelho.y - quadril.y
  return {
    cintura: larguraEm(m, naCintura.y, naCintura.x, 20),
    quadril: extremoNaFaixa(
      m,
      quadril.y - 0.1 * perna,
      quadril.y + 0.3 * perna,
      () => quadril.x,
      'maior',
    ).largura,
    coxa: larguraEm(m, coxa.y, coxa.x, 20),
    panturrilha: membro(m, joelho, tornozelo, 0.2, 0.5),
  }
}
