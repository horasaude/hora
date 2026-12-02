// Laudo da avaliação corporal: tudo sai de peso, altura, idade, % de gordura e cintura/quadril.
// A comunidade é feminina, então as faixas são as de mulheres.

export type Faixa = 'adequado' | 'atencao' | 'risco'

export type EntradaComposicao = {
  peso: number
  alturaCm: number
  idade: number
  gorduraPct: number
  cintura: number
  quadril: number
}

export type Indicador = { valor: number; faixa: Faixa }

export type Composicao = {
  massaGorda: number
  massaMagra: number
  aguaLitros: number
  aguaPct: number
  gastoRepouso: number
  imc: Indicador
  gordura: Indicador
  indiceMassaGorda: Indicador
  indiceMassaMagra: Indicador
  cinturaEstatura: Indicador
  cinturaQuadril: Indicador
  conicidade: Indicador
  nota: number
}

const uma = (n: number) => Math.round(n * 10) / 10
const duas = (n: number) => Math.round(n * 100) / 100

/** Gallagher et al. (2000), mulheres: limites de adequado, elevado e alto por idade. */
function faixaGordura(pct: number, idade: number): Faixa {
  const [baixo, elevado, alto] =
    idade < 40 ? [21, 33, 39] : idade < 60 ? [23, 34, 40] : [24, 36, 42]
  if (pct >= alto) return 'risco'
  if (pct >= elevado || pct < baixo) return 'atencao'
  return 'adequado'
}

/** OMS: 18,5 a 24,9 adequado; sobrepeso atenção; abaixo de 18,5 ou 30 ou mais, risco. */
function faixaImc(imc: number): Faixa {
  if (imc < 18.5 || imc >= 30) return 'risco'
  return imc >= 25 ? 'atencao' : 'adequado'
}

const ate = (valor: number, limite: number, folga: number): Faixa =>
  valor < limite ? 'adequado' : valor < limite + folga ? 'atencao' : 'risco'

/** Índice de conicidade (Valdez, 1993): cintura (m) / (0,109 × raiz(peso / altura)). */
export function conicidade(cinturaCm: number, peso: number, alturaCm: number): number {
  return cinturaCm / 100 / (0.109 * Math.sqrt(peso / (alturaCm / 100)))
}

const PONTOS: Record<Faixa, number> = { adequado: 100, atencao: 60, risco: 25 }

export function calcularComposicao(e: EntradaComposicao): Composicao {
  const metros = e.alturaCm / 100
  const area = metros * metros
  const massaGorda = (e.peso * e.gorduraPct) / 100
  const massaMagra = e.peso - massaGorda
  const agua = massaMagra * 0.733
  const img = massaGorda / area
  const imm = massaMagra / area
  const ind = {
    imc: { valor: uma(e.peso / area), faixa: faixaImc(e.peso / area) },
    gordura: { valor: uma(e.gorduraPct), faixa: faixaGordura(e.gorduraPct, e.idade) },
    indiceMassaGorda: { valor: uma(img), faixa: ate(img, 6.5, 3) },
    indiceMassaMagra: {
      valor: uma(imm),
      faixa: imm > 13.8 ? 'adequado' : imm > 12.5 ? 'atencao' : 'risco',
    },
    cinturaEstatura: {
      valor: duas(e.cintura / e.alturaCm),
      faixa: ate(e.cintura / e.alturaCm, 0.5, 0.1),
    },
    cinturaQuadril: {
      valor: duas(e.cintura / e.quadril),
      faixa: ate(e.cintura / e.quadril, 0.85, 0.05),
    },
    conicidade: {
      valor: duas(conicidade(e.cintura, e.peso, e.alturaCm)),
      faixa: ate(conicidade(e.cintura, e.peso, e.alturaCm), 1.18, 0.07),
    },
  } satisfies Record<string, Indicador>
  const faixas = Object.values(ind).map((i) => PONTOS[i.faixa])
  return {
    massaGorda: uma(massaGorda),
    massaMagra: uma(massaMagra),
    aguaLitros: uma(agua),
    aguaPct: uma((agua / e.peso) * 100),
    gastoRepouso: Math.round(370 + 21.6 * massaMagra),
    ...ind,
    nota: Math.round(faixas.reduce((a, b) => a + b, 0) / faixas.length),
  }
}
