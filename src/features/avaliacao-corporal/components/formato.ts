import { calcularComposicao, type Composicao } from '@/domain/composicao'
import type { Avaliacao } from '../api/avaliacao.api'

export const fmt = (v: number, casas = 1) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })

export const composicaoDe = (a: Avaliacao): Composicao =>
  calcularComposicao({
    peso: a.peso,
    alturaCm: a.altura_cm,
    idade: a.idade,
    gorduraPct: a.gordura_pct,
    cintura: a.cintura,
    quadril: a.quadril,
  })

/** 2026-11-30 vira 30/11/2026. */
export const dataBr = (dia: string) => dia.split('-').reverse().join('/')
