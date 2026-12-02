import { describe, expect, it } from 'vitest'
import { analisar, pesoPadrao, posicaoNaEscala } from './analiseCorporal'

// Bioimpedância real de referência: 1,61 m, 65,3 kg, 26,7% de gordura.
const a = analisar(65.3, 161, 26.7)

describe('analisar (formato bioimpedância)', () => {
  it('peso padrão é IMC 21', () => {
    expect(Math.round(pesoPadrao(161) * 10) / 10).toBe(54.4)
  })
  it('componentes e faixas batem com a bioimpedância de referência', () => {
    expect(a.agua).toEqual({ valor: 35.1, faixa: { min: 27.7, max: 33.8 } })
    expect(a.proteina.valor).toBe(9.5)
    expect(a.minerais.valor).toBe(3.3)
    expect(a.gordura).toEqual({ valor: 17.4, faixa: { min: 10.9, max: 17.4 } })
    expect(a.peso.faixa).toEqual({ min: 46.3, max: 62.6 })
  })
  it('músculo esquelético, grau de obesidade e controle de peso', () => {
    expect(a.musculo).toBe(26.8)
    expect(a.grauObesidade).toBe(120)
    expect(a.controle).toEqual({ pesoIdeal: 62.2, peso: -3.1, gordura: -3.1, musculo: 0 })
  })
  it('regiões somam perto da massa magra e da gorda (cabeça e pescoço de fora)', () => {
    expect(a.magraRegiao).toEqual({ braco: 2.57, tronco: 21.63, perna: 6.84 })
    expect(a.gordaRegiao.tronco).toBe(9.22)
  })
})

describe('posicaoNaEscala', () => {
  const marcas = [12, 15, 18.5, 22, 25]
  it('marca exata cai no ponto da marca', () => {
    expect(posicaoNaEscala(18.5, marcas)).toBe(0.5)
  })
  it('entre marcas, proporcional; fora, cola na ponta', () => {
    expect(posicaoNaEscala(23.5, marcas)).toBe(0.875)
    expect(posicaoNaEscala(5, marcas)).toBe(0)
    expect(posicaoNaEscala(60, marcas)).toBe(1)
  })
})
