// Leitura da silhueta (máscara do corpo) linha por linha: trechos de corpo, larguras e altura total.
// Sem React e sem navegador: recebe a máscara pronta (0 a 1 por pixel) e os pontos do corpo.

export type Mascara = { largura: number; altura: number; dados: ArrayLike<number> }

/** Ponto do corpo em pixels da máscara, com a visibilidade (0 a 1). */
export type Ponto = { x: number; y: number; v: number }

export type Trecho = { ini: number; fim: number }

const LIMIAR = 0.5

/** Trechos contínuos de corpo numa linha (ignora respingos de 1 a 2 pixels). */
export function trechosDaLinha(m: Mascara, y: number): Trecho[] {
  const linha = Math.round(y)
  if (linha < 0 || linha >= m.altura) return []
  const base = linha * m.largura
  const trechos: Trecho[] = []
  let ini = -1
  for (let x = 0; x <= m.largura; x++) {
    const dentro = x < m.largura && (m.dados[base + x] ?? 0) >= LIMIAR
    if (dentro && ini < 0) ini = x
    if (!dentro && ini >= 0) {
      if (x - ini > 2) trechos.push({ ini, fim: x - 1 })
      ini = -1
    }
  }
  return trechos
}

/** Largura em pixels do trecho que passa por x (ou o mais perto dele, até `folga` pixels). */
export function larguraEm(m: Mascara, y: number, x: number, folga = 6): number {
  const trechos = trechosDaLinha(m, y)
  let melhor: Trecho | null = null
  let distancia = Infinity
  for (const t of trechos) {
    const d = x < t.ini ? t.ini - x : x > t.fim ? x - t.fim : 0
    if (d < distancia) [melhor, distancia] = [t, d]
  }
  return melhor && distancia <= folga ? melhor.fim - melhor.ini + 1 : 0
}

/** Primeira e última linha com corpo: a altura da pessoa em pixels. */
export function limitesVerticais(m: Mascara): { topo: number; base: number } | null {
  let topo = -1
  let base = -1
  for (let y = 0; y < m.altura; y++) {
    if (trechosDaLinha(m, y).length === 0) continue
    if (topo < 0) topo = y
    base = y
  }
  return topo < 0 ? null : { topo, base }
}

/** Percorre as linhas de y1 a y2 e devolve a menor ou a maior largura (e em que linha). */
export function extremoNaFaixa(
  m: Mascara,
  y1: number,
  y2: number,
  x: (y: number) => number,
  tipo: 'menor' | 'maior',
): { largura: number; y: number } {
  let achado = { largura: tipo === 'menor' ? Infinity : 0, y: y1 }
  const [de, ate] = [Math.round(Math.min(y1, y2)), Math.round(Math.max(y1, y2))]
  for (let y = de; y <= ate; y++) {
    const l = larguraEm(m, y, x(y))
    if (l === 0) continue
    const troca = tipo === 'menor' ? l < achado.largura : l > achado.largura
    if (troca) achado = { largura: l, y }
  }
  return Number.isFinite(achado.largura) ? achado : { largura: 0, y: y1 }
}

/** Ponto no meio do caminho entre a e b (t = 0 é a, t = 1 é b). */
export const entre = (a: Ponto, b: Ponto, t: number): Ponto => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  v: Math.min(a.v, b.v),
})

/** Perímetro da elipse pelas larguras inteiras (Ramanujan). */
export function perimetroElipse(largura: number, profundidade: number): number {
  const [a, b] = [largura / 2, profundidade / 2]
  if (a + b === 0) return 0
  const h = ((a - b) / (a + b)) ** 2
  return Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)))
}
