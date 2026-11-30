// Fala as orientações da câmera com áudio gravado (scripts/audios-avaliacao.sh). Áudio de arquivo
// toca mesmo com o iPhone no silencioso, ao contrário da voz do navegador.
// No iPhone o tocador só libera depois de um toque: chame destravarVoz no clique.

const PASTA = '/audio/avaliacao/'

let tocador: HTMLAudioElement | null = null
let ultima = ''
let quando = 0

function oTocador() {
  tocador ??= new Audio()
  return tocador
}

/** Toca a fala (id do arquivo). Sem repetir a mesma em menos de 4 segundos. */
export function falar(id: string, sempre = false) {
  if (typeof Audio === 'undefined') return
  const agora = Date.now()
  if (!sempre && id === ultima && agora - quando < 4000) return
  ultima = id
  quando = agora
  const a = oTocador()
  a.src = `${PASTA}${id}.mp3`
  void a.play().catch(() => undefined)
}

/** Chame dentro de um toque: toca o teste de áudio e libera o tocador para as próximas falas. */
export function destravarVoz() {
  falar('teste', true)
}
