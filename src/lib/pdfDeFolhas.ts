// PDF de verdade a partir de folhas HTML (uma por página A4): foto de cada folha em JPEG dentro do PDF.
// As bibliotecas só carregam no clique, para não pesar o app.

const A4 = { largura: 210, altura: 297 }

/** Cada elemento vira uma página A4 (largura cheia; a altura segue a proporção, até a folha). */
export async function pdfDeFolhas(folhas: HTMLElement[]): Promise<Blob> {
  const [{ jsPDF }, { toJpeg }] = await Promise.all([import('jspdf'), import('html-to-image')])
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  for (const [i, folha] of folhas.entries()) {
    const jpg = await toJpeg(folha, { pixelRatio: 2, quality: 0.9, backgroundColor: '#ffffff' })
    const altura = Math.min(A4.altura, (folha.offsetHeight / folha.offsetWidth) * A4.largura)
    if (i > 0) doc.addPage()
    doc.addImage(jpg, 'JPEG', 0, 0, A4.largura, altura)
  }
  return doc.output('blob')
}

/** Entrega o arquivo: no celular abre o compartilhar (Salvar em Arquivos, WhatsApp); no computador baixa. */
export async function entregarArquivo(arquivo: Blob, nome: string, tipo = 'application/pdf') {
  const file = new File([arquivo], nome, { type: tipo })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
