import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useMeuPerfil } from '@/features/auth'
import type { Avaliacao } from '../../api/avaliacao.api'
import { composicaoDe } from '../formato'
import { PaginaComposicao } from './PaginaComposicao'
import { PaginaHistorico } from './PaginaHistorico'
import { PaginaMedidas } from './PaginaMedidas'

type Props = { atual: Avaliacao; lista: Avaliacao[]; aoTerminar: () => void }

/** Abre a impressão do navegador só com o laudo em 3 folhas A4 (Salvar como PDF). */
export function LaudoPdf({ atual, lista, aoTerminar }: Props) {
  const nome = useMeuPerfil().data?.nome ?? ''
  useEffect(() => {
    const fim = () => aoTerminar()
    window.addEventListener('afterprint', fim)
    const id = window.setTimeout(() => window.print(), 300)
    return () => {
      window.clearTimeout(id)
      window.removeEventListener('afterprint', fim)
    }
  }, [aoTerminar])
  const c = composicaoDe(atual)
  const ate = lista.filter((a) => a.dia <= atual.dia)
  return createPortal(
    <div className="area-impressao laudo-pdf font-sistema">
      <PaginaComposicao nome={nome} a={atual} c={c} />
      <PaginaMedidas nome={nome} a={atual} c={c} />
      <PaginaHistorico nome={nome} lista={ate} />
    </div>,
    document.body,
  )
}
