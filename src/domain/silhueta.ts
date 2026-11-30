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

const dentro = (m: Mascara, x: number, y: number) => {
  const [xi, yi] = [Math.round(x), Math.round(y)]
  if (xi < 0 || yi < 0 || xi >= m.largura || yi >= m.altura) return false
  return (m.dados[yi * m.largura + xi] ?? 0) >= LIMIAR
}

/** Largura do membro atravessada de lado a lado, em ângulo reto com o osso de a até b,
 * no ponto t do caminho. Assim o braço aberto em diagonal mede o mesmo que o braço reto. */
export function larguraAtravessada(m: Mascara, a: Ponto, b: Ponto, t: number): number {
  const c = entre(a, b, t)
  const comp = Math.hypot(b.x - a.x, b.y - a.y)
  if (!comp || !dentro(m, c.x, c.y)) return 0
  const [nx, ny] = [-(b.y - a.y) / comp, (b.x - a.x) / comp]
  const PASSO = 0.25
  const andar = (s: number) => {
    let d = 0
    while (d < comp && dentro(m, c.x + nx * s * (d + PASSO), c.y + ny * s * (d + PASSO))) d += PASSO
    return d
  }
  return Math.round(andar(1) + andar(-1))
}

/** A maior largura atravessada entre os pontos de e ate do caminho de a até b. */
export function maiorAtravessada(m: Mascara, a: Ponto, b: Ponto, de: number, ate: number): number {
  let maior = 0
  for (let t = de; t <= ate + 1e-9; t += 0.05)
    maior = Math.max(maior, larguraAtravessada(m, a, b, t))
  return maior
}
