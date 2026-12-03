// Partes da arte do story: degradês para ler o texto, desenhos das atividades e os hábitos feitos.

export const LARGURA = 1080
export const ALTURA = 1920
const BRANCO = '#ffffff'
const VERDE = '#9fe0b8'
const MARGEM = 80

export function carregar(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, falha) => {
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = () => falha(new Error('imagem não carregou'))
    img.src = src
  })
}

/** Foto cobrindo a tela toda, escurecida de leve em cima (logo) e embaixo (texto). Sem caixa nem moldura. */
export function fundo(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  const escala = Math.max(LARGURA / img.width, ALTURA / img.height)
  const l = LARGURA / escala
  const a = ALTURA / escala
  ctx.drawImage(img, (img.width - l) / 2, (img.height - a) / 2, l, a, 0, 0, LARGURA, ALTURA)
  const cima = ctx.createLinearGradient(0, 0, 0, 360)
  cima.addColorStop(0, 'rgba(0,0,0,0.5)')
  cima.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = cima
  ctx.fillRect(0, 0, LARGURA, 360)
  const baixo = ctx.createLinearGradient(0, ALTURA * 0.4, 0, ALTURA)
  baixo.addColorStop(0, 'rgba(0,0,0,0)')
  baixo.addColorStop(0.45, 'rgba(0,0,0,0.55)')
  baixo.addColorStop(1, 'rgba(0,0,0,0.85)')
  ctx.fillStyle = baixo
  ctx.fillRect(0, ALTURA * 0.4, LARGURA, ALTURA * 0.6)
}

/** Logo do ORA centralizada no topo. */
export function logo(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  const alt = 110
  const larg = (img.width / img.height) * alt
  ctx.drawImage(img, (LARGURA - larg) / 2, 110, larg, alt)
}

/** Desenhos das atividades em traço branco, sem fundo, alinhados à esquerda. */
export async function desenhos(ctx: CanvasRenderingContext2D, lista: string[], y: number) {
  const d = 88
  let x = MARGEM - 14
  for (const caminho of lista) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="${caminho}" fill="none" stroke="${BRANCO}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    const img = await carregar(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)
    ctx.drawImage(img, x, y, d, d)
    x += d + 24
  }
}

/** Onde fica cada hábito (x e linha), quebrando quando não cabe. */
function posicoes(ctx: CanvasRenderingContext2D, lista: string[]) {
  ctx.font = 'bold 32px Arial, sans-serif'
  let x = MARGEM
  let linha = 0
  return lista.map((nome) => {
    const largura = 40 + ctx.measureText(nome).width
    if (x + largura > LARGURA - MARGEM) {
      x = MARGEM
      linha += 1
    }
    const p = { nome, x, linha }
    x += largura + 32
    return p
  })
}

/** Altura extra das linhas quebradas dos hábitos. */
export const alturaFeitos = (ctx: CanvasRenderingContext2D, lista: string[]) =>
  (posicoes(ctx, lista).at(-1)?.linha ?? 0) * 52

/** Sinal de certo verde antes de cada hábito feito. */
export function feitos(ctx: CanvasRenderingContext2D, lista: string[], topo: number) {
  for (const { nome, x, linha } of posicoes(ctx, lista)) {
    const y = topo + linha * 52
    ctx.strokeStyle = VERDE
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x, y - 11)
    ctx.lineTo(x + 10, y - 1)
    ctx.lineTo(x + 26, y - 22)
    ctx.stroke()
    ctx.fillStyle = BRANCO
    ctx.fillText(nome, x + 40, y)
  }
}

export { BRANCO, MARGEM, VERDE }
