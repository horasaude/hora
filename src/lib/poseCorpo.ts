// Lê o corpo numa foto no próprio aparelho (MediaPipe do Google, licença Apache 2.0): pontos e silhueta.
// A foto não sai do aparelho para isso. O leitor carrega uma vez e fica pronto para a segunda foto.
import type { PoseLandmarker } from '@mediapipe/tasks-vision'
import type { Foto } from '@/domain/conferenciaFoto'
import { medidaReduzida } from './imagem'

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODELO =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task'

let leitor: Promise<PoseLandmarker> | null = null
/** Placa de vídeo (GPU) primeiro; se ela falhar ao ler (acontece em alguns iPhones), só processador. */
let soProcessador = false

async function criar(): Promise<PoseLandmarker> {
  const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision')
  const arquivos = await FilesetResolver.forVisionTasks(WASM)
  const abrir = (delegate: 'GPU' | 'CPU') =>
    PoseLandmarker.createFromOptions(arquivos, {
      baseOptions: { modelAssetPath: MODELO, delegate },
      runningMode: 'IMAGE',
      numPoses: 1,
      outputSegmentationMasks: true,
    })
  return soProcessador ? abrir('CPU') : abrir('GPU').catch(() => abrir('CPU'))
}

/** Carrega o leitor (pode chamar antes, enquanto a aluna tira as fotos). */
export function prepararLeitor(): Promise<PoseLandmarker> {
  leitor ??= criar().catch((e: unknown) => {
    leitor = null
    throw e
  })
  return leitor
}

/** Pontos do corpo e silhueta de uma imagem já desenhada no canvas. */
async function lerCanvas(canvas: HTMLCanvasElement): Promise<Foto> {
  const { width: largura, height: altura } = canvas
  let resultado
  try {
    resultado = (await prepararLeitor()).detect(canvas)
  } catch (e) {
    if (soProcessador) throw e
    soProcessador = true
    leitor = null
    resultado = (await prepararLeitor()).detect(canvas)
  }
  const mascara = resultado.segmentationMasks?.[0]
  const pontos = resultado.landmarks[0]
  if (!mascara || !pontos) {
    mascara?.close()
    return { mascara: { largura, altura, dados: new Float32Array(largura * altura) }, pontos: [] }
  }
  const m = { largura: mascara.width, altura: mascara.height }
  const dados = mascara.getAsFloat32Array().slice()
  mascara.close()
  return {
    mascara: { ...m, dados },
    pontos: pontos.map((p) => ({ x: p.x * m.largura, y: p.y * m.altura, v: p.visibility })),
  }
}

/** Desenha a imagem reduzida (lado maior até o máximo) num canvas. */
function reduzir(fonte: CanvasImageSource, w: number, h: number, maximo: number) {
  const { largura, altura } = medidaReduzida(w, h, maximo)
  const canvas = document.createElement('canvas')
  canvas.width = largura
  canvas.height = altura
  canvas.getContext('2d')?.drawImage(fonte, 0, 0, largura, altura)
  return canvas
}

/** Pontos do corpo e silhueta da foto, na mesma escala (lado maior até 1024 px). */
export async function lerCorpo(arquivo: File, maximo = 1024): Promise<Foto> {
  const bitmap = await createImageBitmap(arquivo, { imageOrientation: 'from-image' })
  const canvas = reduzir(bitmap, bitmap.width, bitmap.height, maximo)
  bitmap.close()
  return lerCanvas(canvas)
}

/** Lê o quadro atual da câmera, menor, para conferir a pose ao vivo. */
export function lerQuadro(video: HTMLVideoElement, maximo = 384): Promise<Foto> {
  return lerCanvas(reduzir(video, video.videoWidth, video.videoHeight, maximo))
}
