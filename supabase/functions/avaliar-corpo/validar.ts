// Pedido da aluna: peso, altura e idade dela e as duas fotos já enviadas para a pasta dela.

export type Pedido = {
  peso: number
  altura_cm: number
  idade: number
  foto_frente: string
  foto_lado: string
}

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
  return {
    peso: Math.round(peso * 10) / 10,
    altura_cm: Math.round(altura * 10) / 10,
    idade,
    foto_frente: c.foto_frente as string,
    foto_lado: c.foto_lado as string,
  }
}

export type Estimativa = {
  fotos_ok: boolean
  motivo: string | null
  gordura_pct: number | null
  cintura: number | null
  quadril: number | null
  braco: number | null
  antebraco: number | null
  coxa: number | null
  panturrilha: number | null
  confianca: 'alta' | 'media' | 'baixa' | null
}

const FAIXAS: [keyof Estimativa, number, number][] = [
  ['gordura_pct', 5, 70],
  ['cintura', 40, 200],
  ['quadril', 50, 220],
  ['braco', 15, 70],
  ['antebraco', 12, 50],
  ['coxa', 30, 100],
  ['panturrilha', 20, 70],
]

/** Estimativa usável (todas as medidas dentro das faixas do banco) ou o motivo para refazer. */
export function conferirEstimativa(
  e: Estimativa,
): { pronta: true } | { pronta: false; motivo: string } {
  if (!e.fotos_ok) return { pronta: false, motivo: (e.motivo ?? '').slice(0, 300) || PADRAO }
  const fora = FAIXAS.some(([campo, min, max]) => {
    const v = e[campo]
    return typeof v !== 'number' || v < min || v > max
  })
  if (fora || !e.confianca) return { pronta: false, motivo: PADRAO }
  return { pronta: true }
}

const PADRAO =
  'Não consegui ler bem as fotos. Tira de novo seguindo o guia: corpo inteiro, roupa justa e lugar bem iluminado.'
