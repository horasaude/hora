// Pedido da aluna: peso, altura, idade, as duas fotos já na pasta dela e as medidas lidas no aparelho.

export type Pedido = {
  peso: number
  altura_cm: number
  idade: number
  foto_frente: string
  foto_lado: string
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

const CAMINHO = /^[0-9a-f-]{36}\/[\w.-]{1,150}$/i

const numero = (v: unknown, min: number, max: number) =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null

/** Pedido válido ou null. As fotos precisam estar na pasta de quem pede. */
export function lerPedido(corpo: unknown, perfil: string): Pedido | null {
  if (!corpo || typeof corpo !== 'object') return null
  const c = corpo as Record<string, unknown>
  const peso = numero(c.peso, 30, 300)
  const altura = numero(c.altura_cm, 120, 220)
  const idade = numero(c.idade, 14, 100)
  if (peso === null || altura === null || idade === null || !Number.isInteger(idade)) return null
  const fotos = [c.foto_frente, c.foto_lado]
  const ok = fotos.every(
    (f) => typeof f === 'string' && CAMINHO.test(f) && f.startsWith(`${perfil}/`),
  )
  if (!ok || c.foto_frente === c.foto_lado) return null
  const medidas = FAIXAS.map(([campo, min, max]) => [campo, numero(c[campo], min, max)] as const)
  if (medidas.some(([, v]) => v === null)) return null
  return {
    ...Object.fromEntries(medidas.map(([campo, v]) => [campo, Math.round((v ?? 0) * 10) / 10])),
    peso: Math.round(peso * 10) / 10,
    altura_cm: Math.round(altura * 10) / 10,
    idade,
    foto_frente: c.foto_frente as string,
    foto_lado: c.foto_lado as string,
  } as Pedido
}
