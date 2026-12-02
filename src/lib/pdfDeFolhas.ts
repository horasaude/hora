// PDF de verdade a partir de folhas HTML (uma por página A4): cada folha vira JPEG (html2canvas-pro,
// que desenha direto no canvas e funciona no Safari do iPhone) e entra no PDF (jspdf).
// As bibliotecas só carregam no clique, para não pesar o app.

const A4 = { largura: 210, altura: 297 }
const LIMITE_MS = 45_000

function comLimite<T>(p: Promise<T>): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, falha) => setTimeout(() => falha(new Error('demorou demais')), LIMITE_MS)),
  ])
}

async function gerar(folhas: HTMLElement[], aoAvancar?: (feitas: number) => void): Promise<Blob> {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
    import('jspdf'),
    import('html2canvas-pro'),
  ])
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  for (const [i, folha] of folhas.entries()) {
    const canvas = await html2canvas(folha, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: folha.offsetWidth,
      onclone: (_doc, el) => {
        const caixa = el.closest<HTMLElement>('.laudo-captura')
        if (caixa) caixa.style.left = '0'
      },
    })
    const altura = Math.min(A4.altura, (canvas.height / canvas.width) * A4.largura)
    if (i > 0) doc.addPage()
    doc.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, A4.largura, altura)
    canvas.width = 0
    canvas.height = 0
    aoAvancar?.(i + 1)
  }
  return doc.output('blob')
}

/** Cada elemento vira uma página A4 (largura cheia; a altura segue a proporção, até a folha). */
export function pdfDeFolhas(folhas: HTMLElement[], aoAvancar?: (feitas: number) => void) {
  return comLimite(gerar(folhas, aoAvancar))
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
