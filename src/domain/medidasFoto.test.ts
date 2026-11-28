import { describe, expect, it } from 'vitest'
import { conferirFoto, type Foto } from './conferenciaFoto'
import { lerFrente, lerLado } from './leituraFoto'
import { CALIBRACAO, medirFotos } from './medidasFoto'
import { perimetroElipse, type Ponto } from './silhueta'

// Boneco desenhado em retângulos: 1000 px de altura (y 50 a 1049), larguras conhecidas.
type Ret = [number, number, number, number]

function desenhar(rets: Ret[], pontos: Record<number, [number, number, number?]>): Foto {
  const largura = 600
  const altura = 1100
  const dados = new Float32Array(largura * altura)
  for (const [x1, x2, y1, y2] of rets)
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) dados[y * largura + x] = 1
  const p: Ponto[] = Array.from({ length: 33 }, () => ({ x: 0, y: 0, v: 0 }))
  for (const [i, [x, y, v]] of Object.entries(pontos)) p[Number(i)] = { x, y, v: v ?? 1 }
  return { mascara: { largura, altura, dados }, pontos: p }
}

const cabeca: Ret[] = [
  [270, 330, 50, 179],
  [285, 315, 180, 199],
]
const frente = desenhar(
  [
    ...cabeca,
    [200, 400, 200, 259],
    [215, 385, 260, 379],
    [235, 365, 380, 439],
    [205, 395, 440, 559],
    [210, 290, 560, 799],
    [310, 390, 560, 799],
    [225, 275, 800, 1049],
    [325, 375, 800, 1049],
    [150, 190, 210, 329],
    [410, 450, 210, 329],
    [155, 185, 330, 460],
    [415, 445, 330, 460],
  ],
  {
    0: [300, 120],
    11: [180, 210],
    12: [420, 210],
    13: [165, 330],
    14: [435, 330],
    15: [170, 460],
    16: [430, 460],
    23: [260, 520],
    24: [340, 520],
    25: [250, 800],
    26: [350, 800],
    27: [250, 1030],
    28: [350, 1030],
  },
)
const lado = desenhar(
  [
    ...cabeca,
    [255, 345, 200, 379],
    [250, 350, 380, 439],
    [240, 370, 440, 599],
    [255, 345, 600, 799],
    [270, 330, 800, 1049],
  ],
  {
    0: [320, 120],
    11: [300, 210],
    12: [300, 210, 0.1],
    23: [300, 520],
    24: [300, 520, 0.1],
    25: [300, 800],
    26: [300, 800, 0.1],
    27: [300, 1030],
    28: [300, 1030, 0.1],
  },
)

describe('leitura das fotos', () => {
  it('acha as larguras certas na de frente', () => {
    const l = lerFrente(frente)
    expect(l).toMatchObject({
      cintura: 131,
      quadril: 191,
      coxa: 81,
      panturrilha: 51,
      braco: 41,
      antebraco: 31,
    })
    expect(l.fracaoCintura).toBeCloseTo(170 / 310, 2)
  })

  it('acha as profundidades na de lado, na mesma altura da cintura', () => {
    expect(lerLado(lado, lerFrente(frente).fracaoCintura)).toEqual({
      cintura: 101,
      quadril: 131,
      coxa: 91,
      panturrilha: 61,
    })
  })
})

describe('medidas pela foto', () => {
  it('usa a altura como régua e a ANSUR II na cintura', () => {
    const r = medirFotos(frente, lado, 165)
    if (!r.ok) throw new Error(r.motivo)
    const cm = (px: number) => (px * 165) / 999
    const c = CALIBRACAO.cintura
    expect(r.medidas.cintura).toBeCloseTo(
      c.intercepto + c.elipse * perimetroElipse(cm(131), cm(101)),
      1,
    )
    expect(r.medidas.braco).toBeCloseTo(Math.PI * cm(41), 1)
  })

  it('aceita as duas fotos e reconhece a de lado', () => {
    expect(conferirFoto(frente, 'frente')).toBeNull()
    expect(conferirFoto(lado, 'lado')).toBeNull()
    expect(conferirFoto(lado, 'frente')).toBe('corpo_inteiro')
  })

  it('pede para afastar os braços quando encostam no corpo', () => {
    const colado = desenhar(
      [
        [150, 400, 200, 460],
        [205, 395, 440, 559],
        [210, 290, 560, 1049],
        [310, 390, 560, 1049],
      ],
      {
        11: [180, 210],
        12: [420, 210],
        13: [165, 330],
        14: [435, 330],
        15: [170, 460],
        16: [430, 460],
        23: [260, 520],
        24: [340, 520],
        25: [250, 800],
        26: [350, 800],
        27: [250, 1030],
        28: [350, 1030],
      },
    )
    expect(medirFotos(colado, lado, 165)).toMatchObject({ ok: false, foto: 'frente' })
  })
})
