import { describe, expect, it } from 'vitest'
import type { Foto } from './conferenciaFoto'
import { bracoEsticado } from './poseAoVivo'
import type { Ponto } from './silhueta'

// Corpo de lado: coluna de 1000 px (y 50 a 1049); ombro esquerdo visível em (300, 250).
function deLado(punho: [number, number]): Foto {
  const largura = 600
  const altura = 1100
  const dados = new Float32Array(largura * altura)
  for (let y = 50; y < 1050; y++) for (let x = 260; x < 340; x++) dados[y * largura + x] = 1
  const p: Ponto[] = Array.from({ length: 33 }, () => ({ x: 0, y: 0, v: 0 }))
  for (const i of [11, 23, 25, 27]) p[i] = { x: 300, y: 250 + (i - 11) * 40, v: 1 }
  p[15] = { x: punho[0], y: punho[1], v: 1 }
  return { mascara: { largura, altura, dados }, pontos: p }
}

describe('braço da frente na pose de lado', () => {
  it('aceita o braço esticado na altura do ombro', () => {
    expect(bracoEsticado(deLado([560, 260]))).toBe(true)
  })
  it('recusa o braço abaixado ao lado do corpo', () => {
    expect(bracoEsticado(deLado([310, 560]))).toBe(false)
  })
})
