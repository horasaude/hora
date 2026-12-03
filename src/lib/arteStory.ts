// Arte 1080x1920 para o story do Instagram, desenhada no navegador (canvas): foto em cima e moldura embaixo
// com o desenho das atividades feitas, o texto e a logo.

const LARGURA = 1080
const ALTURA = 1920
const FUNDO = '#2c4c44'
const CREME = '#f7f4ee'

export type Arte = {
  foto: Blob
  titulo: string
  /** Nomes das atividades do dia, ex.: "Musculação + Yoga". */
  atividades: string
  /** Caminhos SVG (viewBox 48) dos desenhos das atividades. */
  desenhos: string[]
  detalhe: string
  rodape: string
  logo: string
}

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

const FAIXA = 1380
const VERDE_CLARO = '#3d6359'

/** Foto ocupa a parte de cima inteira; a moldura verde fica embaixo. */
function foto(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  cobrir(ctx, img, 0, 0, LARGURA, FAIXA + 60)
  ctx.fillStyle = FUNDO
  ctx.beginPath()
  ctx.roundRect(0, FAIXA, LARGURA, ALTURA - FAIXA, [56, 56, 0, 0])
  ctx.fill()
}

/** Desenho de cada atividade (traço creme) dentro de um círculo, centralizados na moldura. */
async function desenhos(ctx: CanvasRenderingContext2D, lista: string[]) {
  if (!lista.length) return
  const vao = 28
  const d = Math.min(150, (LARGURA - 160 - vao * (lista.length - 1)) / lista.length)
  let x = (LARGURA - (d * lista.length + vao * (lista.length - 1))) / 2
  const y = FAIXA + 50
  for (const caminho of lista) {
    ctx.fillStyle = VERDE_CLARO
    ctx.beginPath()
    ctx.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2)
    ctx.fill()
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="${caminho}" fill="none" stroke="${CREME}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    const img = await carregar(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)
    ctx.drawImage(img, x + d * 0.18, y + d * 0.18, d * 0.64, d * 0.64)
    x += d + vao
  }
}

function textos(ctx: CanvasRenderingContext2D, a: Arte, logo: HTMLImageElement) {
  const topo = a.desenhos.length ? FAIXA + 300 : FAIXA + 160
  ctx.fillStyle = CREME
  ctx.textAlign = 'center'
  ctx.font = 'bold 84px Arial, sans-serif'
  ctx.fillText(a.titulo, LARGURA / 2, topo)
  ctx.font = '44px Arial, sans-serif'
  ctx.fillText(a.atividades, LARGURA / 2, topo + 70, LARGURA - 120)
  ctx.globalAlpha = 0.8
  ctx.font = '38px Arial, sans-serif'
  ctx.fillText(a.detalhe, LARGURA / 2, topo + 128)
  ctx.globalAlpha = 1
  const alturaLogo = 64
  const larguraLogo = (logo.width / logo.height) * alturaLogo
  ctx.drawImage(logo, (LARGURA - larguraLogo) / 2, ALTURA - 150, larguraLogo, alturaLogo)
  ctx.globalAlpha = 0.7
  ctx.font = '30px Arial, sans-serif'
  ctx.fillText(a.rodape, LARGURA / 2, ALTURA - 40)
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
    foto(ctx, img)
    await desenhos(ctx, a.desenhos)
    textos(ctx, a, logo)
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
