// Medidas do corpo pelas duas fotos: larguras na de frente, profundidades na de lado.
// A altura informada vira a régua. Cintura e quadril viram fita pela base ANSUR II (1.986 mulheres);
// o resto pela elipse. Os fatores de CALIBRACAO se ajustam com casos reais (ml/corpo).
import type { Foto, MotivoFoto } from './conferenciaFoto'
import { lerFrente, lerLado, type Larguras } from './leituraFoto'
import { limitesVerticais, perimetroElipse } from './silhueta'

export type MedidasFoto = {
  cintura: number
  quadril: number
  braco: number
  antebraco: number
  coxa: number
  panturrilha: number
}

/** Regressões da ANSUR II (ml/corpo/medidas.py) e fatores dos membros, ainda 1. */
export const CALIBRACAO = {
  cintura: { intercepto: 3.564, elipse: 1.0169 },
  quadril: { intercepto: 7.906, elipse: 1.0112 },
  coxa: 1,
  panturrilha: 1,
  braco: 1,
  antebraco: 1,
}

/** Confere a posição de braços e pernas na de frente pelas larguras. */
export function conferirLarguras(f: Larguras): MotivoFoto | null {
  if (!f.cintura || !f.quadril) return 'corpo_inteiro'
  if (!f.braco || !f.antebraco || f.braco > f.cintura * 0.45) return 'bracos'
  if (!f.coxa || !f.panturrilha || f.coxa > f.quadril * 0.6) return 'pernas'
  return null
}

/** Centímetros a partir das larguras, profundidades e da altura de cada foto. */
export function emCentimetros(
  frente: Larguras,
  lado: ReturnType<typeof lerLado>,
  pxPorCm: { frente: number; lado: number },
): MedidasFoto {
  const f = (px: number) => px / pxPorCm.frente
  const l = (px: number) => px / pxPorCm.lado
  const c = CALIBRACAO
  const um = (n: number) => Math.round(n * 10) / 10
  return {
    cintura: um(
      c.cintura.intercepto + c.cintura.elipse * perimetroElipse(f(frente.cintura), l(lado.cintura)),
    ),
    quadril: um(
      c.quadril.intercepto + c.quadril.elipse * perimetroElipse(f(frente.quadril), l(lado.quadril)),
    ),
    coxa: um(c.coxa * perimetroElipse(f(frente.coxa), l(lado.coxa))),
    panturrilha: um(c.panturrilha * perimetroElipse(f(frente.panturrilha), l(lado.panturrilha))),
    braco: um(c.braco * Math.PI * f(frente.braco)),
    antebraco: um(c.antebraco * Math.PI * f(frente.antebraco)),
  }
}

/** As duas fotos já lidas viram medidas, ou o motivo para refazer. */
export function medirFotos(
  frente: Foto,
  lado: Foto,
  alturaCm: number,
): { ok: true; medidas: MedidasFoto } | { ok: false; motivo: MotivoFoto; foto: 'frente' | 'lado' } {
  const mf = frente.mascara
  const ml = lado.mascara
  const lf = limitesVerticais(mf)
  const ll = limitesVerticais(ml)
  if (!lf || !ll) return { ok: false, motivo: 'sem_pessoa', foto: lf ? 'lado' : 'frente' }
  const larg = lerFrente(frente)
  const motivo = conferirLarguras(larg)
  if (motivo) return { ok: false, motivo, foto: 'frente' }
  const prof = lerLado(lado, larg.fracaoCintura)
  if (!prof.cintura || !prof.quadril || !prof.coxa || !prof.panturrilha)
    return { ok: false, motivo: 'corpo_inteiro', foto: 'lado' }
  const pxPorCm = { frente: (lf.base - lf.topo) / alturaCm, lado: (ll.base - ll.topo) / alturaCm }
  return { ok: true, medidas: emCentimetros(larg, prof, pxPorCm) }
}
