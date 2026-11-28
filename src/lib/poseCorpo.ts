// Lê o corpo numa foto no próprio aparelho (MediaPipe do Google, licença Apache 2.0): pontos e silhueta.
// A foto não sai do aparelho para isso. O leitor carrega uma vez e fica pronto para a segunda foto.
import type { PoseLandmarker } from '@mediapipe/tasks-vision'
import type { Foto } from '@/domain/conferenciaFoto'
import { medidaReduzida } from './imagem'

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODELO =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task'

let leitor: Promise<PoseLandmarker> | null = null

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
  return abrir('GPU').catch(() => abrir('CPU'))
}

/** Carrega o leitor (pode chamar antes, enquanto a aluna tira as fotos). */
export function prepararLeitor(): Promise<PoseLandmarker> {
  leitor ??= criar().catch((e: unknown) => {
    leitor = null
    throw e
  })
  return leitor
}

/** Pontos do corpo e silhueta da foto, na mesma escala (lado maior até 1024 px). */
export async function lerCorpo(arquivo: File, maximo = 1024): Promise<Foto> {
  const bitmap = await createImageBitmap(arquivo, { imageOrientation: 'from-image' })
  const { largura, altura } = medidaReduzida(bitmap.width, bitmap.height, maximo)
  const canvas = document.createElement('canvas')
  canvas.width = largura
  canvas.height = altura
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, largura, altura)
  bitmap.close()

  const resultado = (await prepararLeitor()).detect(canvas)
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
