import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AvisoErro, BotaoBrilho, Janela } from '@/components/ui'
import { useMeuPerfil } from '@/features/auth'
import { entregarArquivo, pdfDeFolhas } from '@/lib/pdfDeFolhas'
import type { Avaliacao } from '../../api/avaliacao.api'
import { pdf } from '../../textosPdf'
import { composicaoDe } from '../formato'
import { PaginaComposicao } from './PaginaComposicao'
import { PaginaHistorico } from './PaginaHistorico'
import { PaginaMedidas } from './PaginaMedidas'

type Props = { atual: Avaliacao; lista: Avaliacao[]; aoTerminar: () => void }

/** Monta as 3 folhas fora da tela e gera o PDF de verdade; quando pronto, Salvar (toque novo, vale no iPhone). */
function useGerar(folhas: React.RefObject<HTMLDivElement | null>) {
  const [arquivo, setArquivo] = useState<Blob | null>(null)
  const [erro, setErro] = useState(false)
  useEffect(() => {
    let vivo = true
    const id = window.setTimeout(() => {
      const els = [...(folhas.current?.querySelectorAll<HTMLElement>('.laudo-folha') ?? [])]
      pdfDeFolhas(els)
        .then((b) => vivo && setArquivo(b))
        .catch(() => vivo && setErro(true))
    }, 300)
    return () => {
      vivo = false
      window.clearTimeout(id)
    }
  }, [folhas])
  return { arquivo, erro }
}

export function LaudoPdf({ atual, lista, aoTerminar }: Props) {
  const nome = useMeuPerfil().data?.nome ?? ''
  const folhas = useRef<HTMLDivElement>(null)
  const { arquivo, erro } = useGerar(folhas)
  const c = composicaoDe(atual)
  const ate = lista.filter((a) => a.dia <= atual.dia)
  return (
    <>
      {createPortal(
        <div ref={folhas} aria-hidden className="laudo-captura laudo-pdf font-sistema">
          <PaginaComposicao nome={nome} a={atual} c={c} />
          <PaginaMedidas nome={nome} a={atual} c={c} />
          <PaginaHistorico nome={nome} lista={ate} />
        </div>,
        document.body,
      )}
      <Janela
        titulo={arquivo ? pdf.pronto : pdf.gerando}
        aoFechar={aoTerminar}
        rodape={
          <>
            <BotaoBrilho tom="cinza" onClick={aoTerminar}>
              {pdf.fechar}
            </BotaoBrilho>
            <BotaoBrilho
              disabled={!arquivo}
              onClick={() => arquivo && void entregarArquivo(arquivo, pdf.arquivo(atual.dia))}
            >
              {arquivo ? pdf.salvar : pdf.gerando}
            </BotaoBrilho>
          </>
        }
      >
        <AvisoErro texto={erro ? pdf.erroGerar : null} />
      </Janela>
    </>
  )
}
