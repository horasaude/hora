// Réguas do laudo em PDF: onde cada indicador cai entre as faixas (mulheres).
// Os cortes são os mesmos das faixas de src/domain/composicao.ts.

export type Regua = {
  /** Valores que separam as faixas, do menor para o maior. */
  cortes: number[]
  /** Um nome por faixa (cortes + 1). */
  rotulos: string[]
  /** Começo e fim da régua desenhada. */
  min: number
  max: number
}

/** Gallagher et al. (2000) por idade. */
export function reguaGordura(idade: number): Regua {
  const cortes = idade < 40 ? [21, 33, 39] : idade < 60 ? [23, 34, 40] : [24, 36, 42]
  return { cortes, rotulos: ['Atenção', 'Adequado', 'Elevado', 'Alto risco'], min: 10, max: 50 }
}

export const REGUAS = {
  imc: {
    cortes: [18.5, 25, 30],
    rotulos: ['Baixo peso', 'Eutrofia', 'Sobrepeso', 'Obesidade'],
    min: 15,
    max: 40,
  },
  indiceMassaGorda: {
    cortes: [6.5, 9.5],
    rotulos: ['Adequado', 'Elevado', 'Alto'],
    min: 2,
    max: 14,
  },
  indiceMassaMagra: {
    cortes: [12.5, 13.8],
    rotulos: ['Baixo', 'Atenção', 'Adequado'],
    min: 10,
    max: 22,
  },
  cintura: {
    cortes: [80, 88],
    rotulos: ['Baixo risco', 'Moderado', 'Alto risco'],
    min: 55,
    max: 115,
  },
  cinturaEstatura: {
    cortes: [0.5, 0.6],
    rotulos: ['Baixo risco', 'Moderado', 'Alto risco'],
    min: 0.35,
    max: 0.75,
  },
  cinturaQuadril: {
    cortes: [0.85, 0.9],
    rotulos: ['Adequado', 'Atenção', 'Inadequado'],
    min: 0.6,
    max: 1.05,
  },
  conicidade: {
    cortes: [1.18, 1.25],
    rotulos: ['Adequado', 'Atenção', 'Inadequado'],
    min: 1,
    max: 1.45,
  },
} satisfies Record<string, Regua>

/** Posição na régua, de 0 a 1 (fora dos limites fica na ponta). */
export function posicaoNaRegua(r: Regua, valor: number): number {
  return Math.min(1, Math.max(0, (valor - r.min) / (r.max - r.min)))
}

/** Nome da faixa em que o valor cai. */
export function faixaNaRegua(r: Regua, valor: number): string {
  const i = r.cortes.findIndex((c) => valor < c)
  return r.rotulos[i === -1 ? r.cortes.length : i] ?? ''
}
