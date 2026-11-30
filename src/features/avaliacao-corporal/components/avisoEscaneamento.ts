import type { Leitura } from '../hooks/useLeituraAoVivo'
import type { Fase } from '../hooks/useEscaneamento'
import { aoVivo, camera as t } from '../textosEscaneamento'

type Estado = {
  fase: Fase
  lado: boolean
  erro: boolean
  semLeitor: boolean
  nivelOk: boolean
  leitura: Leitura | null
}

/** O que escrever na tela e qual fala tocar (id do áudio; null = nenhuma), nessa ordem:
 * câmera, leitor, nível do celular e pose. */
export function avisoEscaneamento(e: Estado): { texto: string; fala: string | null } {
  if (e.erro) return { texto: t.erro, fala: null }
  if (e.semLeitor) return { texto: t.semLeitor, fala: null }
  if (e.fase === 'foto') return { texto: t.foto, fala: null }
  if (e.fase === 'contagem') return { texto: e.lado ? t.poseLado : t.poseFrente, fala: null }
  if (!e.nivelOk) return { texto: t.nivel, fala: 'nivel' }
  if (e.fase === 'nivel') return { texto: t.nivelOk, fala: 'nivel_ok' }
  if (!e.leitura) return { texto: t.preparando, fala: null }
  if (e.leitura.motivo) return { texto: aoVivo[e.leitura.motivo], fala: e.leitura.motivo }
  return { texto: t.escaneando, fala: 'escaneando' }
}
