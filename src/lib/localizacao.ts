/** Precisão em metros da posição atual, ou null se negada, indisponível ou demorou mais de 10 s. Não guarda onde a pessoa está. */
export function pedirPrecisao(): Promise<number | null> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return Promise.resolve(null)
  return new Promise((resolver) => {
    navigator.geolocation.getCurrentPosition(
      (p) => resolver(Math.round(p.coords.accuracy)),
      () => resolver(null),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    )
  })
}

/** true quando a pessoa já bloqueou a localização para o site (o pedido nem aparece mais). */
export async function localizacaoBloqueada(): Promise<boolean> {
  try {
    const estado = await navigator.permissions?.query({ name: 'geolocation' })
    return estado?.state === 'denied'
  } catch {
    return false
  }
}
