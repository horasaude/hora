// Confere a pose no quadro da câmera, ao vivo: as mesmas regras da foto e, de lado,
// o braço da frente esticado na altura do ombro. A foto só é tirada quando tudo passa.
import { conferirFoto, ladoVisivel, P, pt, type Foto, type MotivoFoto } from './conferenciaFoto'
import { lerFrente } from './leituraFoto'
import { conferirLarguras } from './medidasFoto'
import { limitesVerticais } from './silhueta'

/** De lado: o punho do lado que aparece fica à frente do ombro, quase na mesma altura. */
export function bracoEsticado(f: Foto): boolean {
  const lim = limitesVerticais(f.mascara)
  if (!lim) return false
  const alturaPx = lim.base - lim.topo
  const e = ladoVisivel(f.pontos) === 'E'
  const ombro = pt(f.pontos, e ? P.ombroE : P.ombroD)
  const punho = pt(f.pontos, e ? P.punhoE : P.punhoD)
  if (punho.v < 0.5) return false
  const naAltura = Math.abs(punho.y - ombro.y) < alturaPx * 0.1
  const longe = Math.abs(punho.x - ombro.x) > alturaPx * 0.2
  return naAltura && longe
}

/** Motivo para ajustar a pose agora, ou null se o quadro já serve para a foto. */
export function poseAoVivo(f: Foto, vista: 'frente' | 'lado'): MotivoFoto | null {
  const motivo = conferirFoto(f, vista)
  if (motivo) return motivo
  if (vista === 'frente') return conferirLarguras(lerFrente(f))
  return bracoEsticado(f) ? null : 'braco_lado'
}
