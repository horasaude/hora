// Sensor de inclinação do celular (deviceorientation). No iPhone precisa de permissão,
// pedida no toque que abre a câmera.

type ComPermissao = { requestPermission?: () => Promise<'granted' | 'denied'> }

/** Pede o sensor (só o iPhone pergunta). Chame dentro do clique. */
export async function pedirSensor(): Promise<void> {
  if (typeof DeviceOrientationEvent === 'undefined') return
  const pedir = (DeviceOrientationEvent as unknown as ComPermissao).requestPermission
  if (pedir) await pedir().catch(() => 'denied')
}

/** Escuta a inclinação (beta, em graus). Devolve a função que para de escutar. */
export function ouvirInclinacao(aoMudar: (beta: number) => void): () => void {
  const ouvir = (e: DeviceOrientationEvent) => {
    if (e.beta !== null) aoMudar(e.beta)
  }
  window.addEventListener('deviceorientation', ouvir)
  return () => window.removeEventListener('deviceorientation', ouvir)
}
