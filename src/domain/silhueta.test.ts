import { describe, expect, it } from 'vitest'
import { larguraAtravessada, type Mascara } from './silhueta'

// Faixa de 20 px de espessura em diagonal de 45 graus, como um braço aberto.
function diagonal(): Mascara {
  const n = 300
  const dados = new Float32Array(n * n)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) if (Math.abs(x - y) / Math.SQRT2 <= 10) dados[y * n + x] = 1
  return { largura: n, altura: n, dados }
}

describe('largura atravessada', () => {
  it('mede o braço em diagonal pela espessura, não pela linha reta', () => {
    const a = { x: 50, y: 50, v: 1 }
    const b = { x: 250, y: 250, v: 1 }
    expect(Math.abs(larguraAtravessada(diagonal(), a, b, 0.5) - 20)).toBeLessThanOrEqual(1)
  })
})
