// Arte 1080x1920 para o story do Instagram, desenhada no navegador (canvas), com a foto, a logo e o texto.

const LARGURA = 1080
const ALTURA = 1920
const FUNDO = '#2c4c44'
const CREME = '#f7f4ee'

export type Arte = { foto: Blob; titulo: string; detalhe: string; rodape: string; logo: string }

function carregar(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, falha) => {
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = () => falha(new Error('imagem não carregou'))
    img.src = src
  })
}

/** Desenha a imagem cobrindo o retângulo (corta o que sobra, como object-fit: cover). */
function cobrir(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  l: number,
  a: number,
) {
  const escala = Math.max(l / img.width, a / img.height)
  const lw = l / escala
  const ah = a / escala
  ctx.drawImage(img, (img.width - lw) / 2, (img.height - ah) / 2, lw, ah, x, y, l, a)
}

function foto(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(80, 380, LARGURA - 160, 1080, 48)
  ctx.clip()
  cobrir(ctx, img, 80, 380, LARGURA - 160, 1080)
  ctx.restore()
}

function textos(ctx: CanvasRenderingContext2D, a: Arte) {
  ctx.fillStyle = CREME
  ctx.textAlign = 'center'
  ctx.font = 'bold 96px Arial, sans-serif'
  ctx.fillText(a.titulo, LARGURA / 2, 1580)
  ctx.font = '48px Arial, sans-serif'
  ctx.fillText(a.detalhe, LARGURA / 2, 1655)
  ctx.globalAlpha = 0.7
  ctx.font = '36px Arial, sans-serif'
  ctx.fillText(a.rodape, LARGURA / 2, 1730)
  ctx.globalAlpha = 1
}

/** Monta a arte e devolve um PNG pronto para compartilhar. */
export async function montarArte(a: Arte): Promise<Blob> {
  const url = URL.createObjectURL(a.foto)
  try {
    const [img, logo] = await Promise.all([carregar(url), carregar(a.logo)])
    const canvas = document.createElement('canvas')
    canvas.width = LARGURA
    canvas.height = ALTURA
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('sem canvas')
    ctx.fillStyle = FUNDO
    ctx.fillRect(0, 0, LARGURA, ALTURA)
    const alturaLogo = 110
    const larguraLogo = (logo.width / logo.height) * alturaLogo
    ctx.drawImage(logo, (LARGURA - larguraLogo) / 2, 220, larguraLogo, alturaLogo)
    foto(ctx, img)
    textos(ctx, a)
    return await new Promise<Blob>((ok, falha) =>
      canvas.toBlob((b) => (b ? ok(b) : falha(new Error('sem imagem'))), 'image/png'),
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Abre o compartilhar do celular com a arte. Devolve 'compartilhou', 'cancelou' ou 'sem-suporte' (computador). */
export async function compartilharArte(
  arte: Blob,
  nome: string,
): Promise<'compartilhou' | 'cancelou' | 'sem-suporte'> {
  const arquivo = new File([arte], nome, { type: 'image/png' })
  if (!navigator.canShare?.({ files: [arquivo] })) return 'sem-suporte'
  try {
    await navigator.share({ files: [arquivo] })
    return 'compartilhou'
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return 'cancelou'
    throw e
  }
}

/** Sem compartilhar (computador): baixa a arte. */
export function baixarArte(arte: Blob, nome: string) {
  const url = URL.createObjectURL(arte)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
