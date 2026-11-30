// Pedido da aluna: peso, altura, idade e as medidas lidas no aparelho. As fotos não saem do aparelho.

export type Pedido = {
  peso: number
  altura_cm: number
  idade: number
  cintura: number
  quadril: number
  braco: number
  antebraco: number
  coxa: number
  panturrilha: number
}

const FAIXAS = [
  ['cintura', 40, 200],
  ['quadril', 50, 220],
  ['braco', 15, 70],
  ['antebraco', 12, 50],
  ['coxa', 30, 100],
  ['panturrilha', 20, 70],
] as const

const numero = (v: unknown, min: number, max: number) =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null

/** Pedido válido ou null. */
export function lerPedido(corpo: unknown): Pedido | null {
  if (!corpo || typeof corpo !== 'object') return null
  const c = corpo as Record<string, unknown>
  const peso = numero(c.peso, 30, 300)
  const altura = numero(c.altura_cm, 120, 220)
  const idade = numero(c.idade, 14, 100)
  if (peso === null || altura === null || idade === null || !Number.isInteger(idade)) return null
  const medidas = FAIXAS.map(([campo, min, max]) => [campo, numero(c[campo], min, max)] as const)
  if (medidas.some(([, v]) => v === null)) return null
  return {
    ...Object.fromEntries(medidas.map(([campo, v]) => [campo, Math.round((v ?? 0) * 10) / 10])),
    peso: Math.round(peso * 10) / 10,
    altura_cm: Math.round(altura * 10) / 10,
    idade,
  } as Pedido
}
