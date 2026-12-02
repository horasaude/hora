// Análise no formato dos laudos de bioimpedância (estilo InBody), a partir de peso, altura e % de gordura.
// Proporções calibradas com uma bioimpedância real de referência (mulher, 1,61 m, 65,3 kg, 26,7%).
// Água, proteína, minerais, músculo esquelético e os valores por região são ESTIMADOS pela massa magra.

const IMC_PADRAO = 21
const FRACAO = { agua: 0.733, proteina: 0.198, minerais: 0.069, musculo: 0.56 }
const GORDURA_IDEAL = 0.23
const MAGRA_POR_REGIAO = { braco: 0.0537, tronco: 0.452, perna: 0.143 }
const GORDA_POR_REGIAO = { braco: 0.06, tronco: 0.529, perna: 0.144 }

export type Faixa = { min: number; max: number }
export type Componente = { valor: number; faixa: Faixa }
export type Regioes = { braco: number; tronco: number; perna: number }

const uma = (n: number) => Math.round(n * 10) / 10
const faixa = (padrao: number, de: number, ate: number): Faixa => ({
  min: uma(padrao * de),
  max: uma(padrao * ate),
})
const regioes = (total: number, p: Regioes): Regioes => ({
  braco: Math.round(total * p.braco * 100) / 100,
  tronco: Math.round(total * p.tronco * 100) / 100,
  perna: Math.round(total * p.perna * 100) / 100,
})

/** Peso padrão: IMC 21 na altura dela (a base das faixas e das barras). */
export const pesoPadrao = (alturaCm: number) => IMC_PADRAO * (alturaCm / 100) ** 2

export function analisar(peso: number, alturaCm: number, gorduraPct: number) {
  const gorda = (peso * gorduraPct) / 100
  const magra = peso - gorda
  const padrao = pesoPadrao(alturaCm)
  const magraPadrao = padrao * (1 - 0.23)
  const gordaPadrao = padrao * 0.25
  const musculo = magra * FRACAO.musculo
  const musculoPadrao = padrao * 0.44
  const pesoIdeal = magra / (1 - GORDURA_IDEAL)
  const comp = (f: number): Componente => ({
    valor: uma(magra * f),
    faixa: faixa(magraPadrao * f, 0.9, 1.1),
  })
  return {
    agua: comp(FRACAO.agua),
    proteina: comp(FRACAO.proteina),
    minerais: comp(FRACAO.minerais),
    gordura: { valor: uma(gorda), faixa: faixa(gordaPadrao, 0.8, 1.28) },
    peso: { valor: uma(peso), faixa: faixa(padrao, 0.85, 1.15) },
    musculo: uma(musculo),
    /** Barras em % do padrão: peso, músculo esquelético e gordura. */
    barras: {
      peso: Math.round((peso / padrao) * 100),
      musculo: Math.round((musculo / musculoPadrao) * 100),
      gordura: Math.round((gorda / gordaPadrao) * 100),
    },
    grauObesidade: Math.round((peso / padrao) * 100),
    controle: {
      pesoIdeal: uma(pesoIdeal),
      peso: uma(pesoIdeal - peso),
      gordura: uma(pesoIdeal * GORDURA_IDEAL - gorda),
      musculo: musculo < musculoPadrao * 0.9 ? uma(musculoPadrao * 0.9 - musculo) : 0,
    },
    magraRegiao: regioes(magra, MAGRA_POR_REGIAO),
    gordaRegiao: regioes(gorda, GORDA_POR_REGIAO),
  }
}

export type Analise = ReturnType<typeof analisar>

/** Escalas das barras (marcas igualmente espaçadas, como no laudo) e a faixa normal de cada uma. */
export const ESCALAS = {
  peso: { marcas: [55, 70, 85, 100, 115, 130, 145, 160, 175, 190, 205], normal: [85, 115] },
  musculo: { marcas: [70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170], normal: [90, 110] },
  gordura: { marcas: [40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240], normal: [80, 160] },
  imc: { marcas: [12, 15, 18.5, 22, 25, 28, 32, 35, 38, 41, 45], normal: [18.5, 25] },
  pgc: { marcas: [8, 13, 18, 23, 28, 33, 38, 43, 48, 53, 58], normal: [18, 28] },
} as const

/** Posição (0 a 1) do valor na régua de marcas igualmente espaçadas; fora dela, cola na ponta. */
export function posicaoNaEscala(valor: number, marcas: readonly number[]): number {
  const n = marcas.length - 1
  const primeira = marcas[0] ?? 0
  const ultima = marcas[n] ?? 1
  if (valor <= primeira) return 0
  if (valor >= ultima) return 1
  const i = marcas.findIndex((m, k) => valor >= m && valor <= (marcas[k + 1] ?? m))
  const de = marcas[i] ?? primeira
  const ate = marcas[i + 1] ?? ultima
  return (i + (valor - de) / (ate - de || 1)) / n
}
