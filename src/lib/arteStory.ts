// Arte 1080x1920 para o story do Instagram, desenhada no navegador (canvas): a foto do treino na tela toda,
// a logo do ORA em cima e, embaixo, direto sobre a foto (sem caixa nem moldura), o que ela fez hoje.

import {
  alturaFeitos,
  ALTURA,
  BRANCO,
  carregar,
  desenhos,
  feitos,
  fundo,
  LARGURA,
  logo as desenharLogo,
  MARGEM,
  VERDE,
} from './arteStoryPartes'

export type Arte = {
  foto: Blob
  logo: string
  /** Etiqueta pequena, ex.: "TREINO CONCLUÍDO". */
  etiqueta: string
  /** Nomes das atividades do dia, ex.: "Musculação + Yoga". */
  titulo: string
  /** Caminhos SVG (viewBox 48) dos desenhos das atividades. */
  desenhos: string[]
  /** Hábitos feitos hoje, ex.: ["Treino", "Água", "Sono"]. */
  feitos: string[]
  rodape: string
}

/** Rodapé de baixo para cima: site, hábitos, desenhos, título e etiqueta. */
async function rodape(ctx: CanvasRenderingContext2D, a: Arte) {
  ctx.textAlign = 'left'
  ctx.globalAlpha = 0.7
  ctx.fillStyle = BRANCO
  ctx.font = '26px Arial, sans-serif'
  ctx.fillText(a.rodape, MARGEM, ALTURA - 70)
  ctx.globalAlpha = 1
  let y = ALTURA - 150
  if (a.feitos.length) {
    const extra = alturaFeitos(ctx, a.feitos)
    feitos(ctx, a.feitos, y - extra)
    y -= 70 + extra
  }
  if (a.desenhos.length) {
    await desenhos(ctx, a.desenhos, y - 88)
    y -= 120
  }
  ctx.fillStyle = BRANCO
  ctx.font = 'bold 64px Arial, sans-serif'
  ctx.fillText(a.titulo, MARGEM, y, LARGURA - MARGEM * 2)
  ctx.fillStyle = VERDE
  ctx.font = 'bold 28px Arial, sans-serif'
  ctx.letterSpacing = '5px'
  ctx.fillText(a.etiqueta, MARGEM, y - 84)
  ctx.letterSpacing = '0px'
}

/** Monta a arte e devolve um PNG pronto para compartilhar. */
export async function montarArte(a: Arte): Promise<Blob> {
  const url = URL.createObjectURL(a.foto)
  try {
    const [img, marca] = await Promise.all([carregar(url), carregar(a.logo)])
    const canvas = document.createElement('canvas')
    canvas.width = LARGURA
    canvas.height = ALTURA
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('sem canvas')
    fundo(ctx, img)
    desenharLogo(ctx, marca)
    await rodape(ctx, a)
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
