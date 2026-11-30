import { useEffect, useRef, useState } from 'react'

/** Foto do quadro atual do vídeo, sem espelhar (o espelho é só na tela). */
export function quadro(v: HTMLVideoElement | null) {
  return new Promise<File | null>((ok) => {
    if (!v || !v.videoWidth) return ok(null)
    const canvas = document.createElement('canvas')
    canvas.width = v.videoWidth
    canvas.height = v.videoHeight
    canvas.getContext('2d')?.drawImage(v, 0, 0)
    canvas.toBlob(
      (b) => ok(b ? new File([b], 'foto.jpg', { type: 'image/jpeg' }) : null),
      'image/jpeg',
      0.92,
    )
  })
}

/** Câmera ao vivo no próprio app: liga ao abrir, desliga ao fechar e troca frente e traseira. */
export function useCamera(aberta: boolean) {
  const video = useRef<HTMLVideoElement>(null)
  const [frontal, setFrontal] = useState(true)
  const [falhou, setFalhou] = useState(false)
  const semCamera = typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia

  useEffect(() => {
    if (!aberta || semCamera) return
    let fluxo: MediaStream | null = null
    let viva = true
    navigator.mediaDevices
      .getUserMedia({
        audio: false,
        video: {
          facingMode: frontal ? 'user' : 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1920 },
        },
      })
      .then((s) => {
        if (!viva) return s.getTracks().forEach((t) => t.stop())
        fluxo = s
        if (video.current) {
          video.current.srcObject = s
          void video.current.play()
        }
      })
      .catch(() => setFalhou(true))
    return () => {
      viva = false
      fluxo?.getTracks().forEach((t) => t.stop())
    }
  }, [aberta, frontal, semCamera])

  const virar = () => {
    setFalhou(false)
    setFrontal((f) => !f)
  }
  return { video, frontal, virar, erro: semCamera || falhou }
}
