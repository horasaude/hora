import { useLocalizacaoBloqueada } from '../hooks/useLocalizacao'
import { textos } from '../textos'

/** Aviso só quando a localização está bloqueada: o treino conta, mas sem o selo de verificado. */
export function AvisoLocalizacao() {
  const bloqueada = useLocalizacaoBloqueada()
  if (!bloqueada.data) return null
  return <p className="text-[13px] text-terracota-escuro">{textos.semLocalizacao}</p>
}
